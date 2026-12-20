// Task graph: load, validate, query. The graph (docs/graph/tasks.json) is the single source of truth for the plan.
import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { parseFrontmatter } from './common.mjs'

export const STATUSES = ['backlog', 'todo', 'doing', 'review', 'blocked', 'done']
export const REVIEWS = ['none', 'reviewer', 'safety-reviewer']
const TRANSITIONS = {
  todo: ['doing', 'blocked'],
  doing: ['review', 'done', 'todo', 'blocked'],
  review: ['done', 'doing', 'blocked'],
  blocked: ['todo', 'doing'],
  done: [],
  backlog: ['todo'],
}

export const tasksPath = (root) => join(root, 'docs', 'graph', 'tasks.json')
export const loadTasks = (root) => JSON.parse(readFileSync(tasksPath(root), 'utf8'))
export const saveTasks = (root, doc) => writeFileSync(tasksPath(root), `${JSON.stringify(doc, null, 2)}\n`)

export function agentNames(root) {
  const dir = join(root, '.claude', 'agents')
  if (!existsSync(dir)) return new Set()
  const names = new Set()
  for (const f of readdirSync(dir)) {
    if (!f.endsWith('.md')) continue
    const { data } = parseFrontmatter(readFileSync(join(dir, f), 'utf8'))
    if (data?.name) names.add(data.name)
  }
  return names
}

export const byId = (doc) => new Map(doc.tasks.map((t) => [t.id, t]))

export function ancestors(doc, id, map = byId(doc), seen = new Set()) {
  for (const d of map.get(id)?.deps ?? []) {
    if (!seen.has(d)) { seen.add(d); ancestors(doc, d, map, seen) }
  }
  return seen
}

export function validate(doc, { agents = new Set() } = {}) {
  const errors = []
  const err = (m) => errors.push(m)
  if (doc.version !== 1) err('version must be 1')
  const phaseIds = (doc.phases ?? []).map((p) => p.id)
  if (new Set(phaseIds).size !== phaseIds.length) err('duplicate phase ids')
  const map = new Map()
  for (const t of doc.tasks ?? []) {
    if (map.has(t.id)) err(`duplicate task id ${t.id}`)
    map.set(t.id, t)
  }
  const okAgents = new Set([...agents, 'human'])
  for (const t of map.values()) {
    const at = `task ${t.id}`
    if (!phaseIds.includes(t.phase)) err(`${at}: unknown phase ${t.phase}`)
    if (!STATUSES.includes(t.status)) err(`${at}: bad status ${t.status}`)
    if (!REVIEWS.includes(t.review)) err(`${at}: bad review ${t.review}`)
    if (agents.size && !okAgents.has(t.agent)) err(`${at}: unknown agent ${t.agent}`)
    if (!t.title) err(`${at}: missing title`)
    if (!Array.isArray(t.acceptance) || t.acceptance.length === 0) err(`${at}: needs acceptance criteria`)
    for (const d of t.deps ?? []) if (!map.has(d)) err(`${at}: dep ${d} does not exist`)
    const phase = doc.phases.find((p) => p.id === t.phase)
    if (phase?.backlog && t.status !== 'backlog') err(`${at}: tasks in backlog phase must be status backlog`)
    if (!phase?.backlog && t.status === 'backlog') err(`${at}: status backlog outside a backlog phase`)
    if (t.agent === 'human' && t.review !== 'none') err(`${at}: human tasks cannot require agent review`)
  }
  // cycles
  const state = new Map()
  const visit = (id, path) => {
    if (state.get(id) === 2) return
    if (state.get(id) === 1) { err(`cycle: ${[...path, id].join(' -> ')}`); return }
    state.set(id, 1)
    for (const d of map.get(id)?.deps ?? []) if (map.has(d)) visit(d, [...path, id])
    state.set(id, 2)
  }
  for (const id of map.keys()) visit(id, [])
  if (errors.length) return errors
  // phase invariants: one gate per delivery phase; gate waits for the whole phase; next phase waits for the gate
  const active = doc.phases.filter((p) => !p.backlog)
  const gates = new Map()
  for (const p of active) {
    const g = doc.tasks.filter((t) => t.phase === p.id && t.type === 'gate')
    if (g.length !== 1) err(`phase ${p.id}: needs exactly one gate task (has ${g.length})`)
    else gates.set(p.id, g[0])
  }
  for (const p of active) {
    const gate = gates.get(p.id)
    if (!gate) continue
    for (const t of doc.tasks.filter((x) => x.phase === p.id && x.id !== gate.id)) {
      if (!ancestors(doc, gate.id, map).has(t.id)) err(`gate ${gate.id} does not wait for ${t.id}`)
    }
  }
  active.forEach((p, i) => {
    if (i === 0) return
    const prev = gates.get(active[i - 1].id)
    if (!prev) return
    for (const t of doc.tasks.filter((x) => x.phase === p.id && x.type !== 'gate')) {
      if (t.id !== prev.id && !ancestors(doc, t.id, map).has(prev.id)) err(`task ${t.id} (phase ${p.id}) must depend, directly or not, on gate ${prev.id}`)
    }
  })
  for (const t of doc.tasks) {
    if (t.status === 'backlog') continue
    for (const d of t.deps ?? []) if (map.get(d)?.status === 'backlog') err(`task ${t.id} depends on backlog task ${d}`)
  }
  return errors
}

export function ready(doc) {
  const map = byId(doc)
  return doc.tasks.filter((t) => t.status === 'todo' && (t.deps ?? []).every((d) => map.get(d)?.status === 'done'))
}

const overlaps = (a, b) => a === b || (a.endsWith('/') && b.startsWith(a)) || (b.endsWith('/') && a.startsWith(b))

/** Pairs of tasks that share files and so must not run in parallel. */
export function conflicts(tasks) {
  const out = []
  for (let i = 0; i < tasks.length; i++) {
    for (let j = i + 1; j < tasks.length; j++) {
      const hit = (tasks[i].files ?? []).some((a) => (tasks[j].files ?? []).some((b) => overlaps(a, b)))
      if (hit) out.push([tasks[i].id, tasks[j].id])
    }
  }
  return out
}

export function canTransition(task, to) {
  if (!(TRANSITIONS[task.status] ?? []).includes(to)) return `cannot go ${task.status} -> ${to}`
  if (to === 'done' && task.review !== 'none' && task.status !== 'review') {
    return `${task.id} needs ${task.review}: move it to review first, then done once the review passes`
  }
  return null
}

export function mermaid(doc) {
  const lines = ['graph LR']
  const label = (t) => `${t.id}["${t.id} ${t.title.replace(/"/g, "'")}<br/>${t.agent}"]`
  for (const p of doc.phases) {
    lines.push(`  subgraph ${p.id}["${p.id} ${p.name}"]`)
    for (const t of doc.tasks.filter((x) => x.phase === p.id)) lines.push(`    ${label(t)}:::${t.status}`)
    lines.push('  end')
  }
  for (const t of doc.tasks) for (const d of t.deps ?? []) lines.push(`  ${d} --> ${t.id}`)
  lines.push('  classDef done fill:#d1fae5,stroke:#047857')
  lines.push('  classDef doing fill:#dbeafe,stroke:#1d4ed8')
  lines.push('  classDef review fill:#ede9fe,stroke:#6d28d9')
  lines.push('  classDef blocked fill:#fee2e2,stroke:#b91c1c')
  lines.push('  classDef backlog fill:#f3f4f6,stroke:#9ca3af,stroke-dasharray:3')
  lines.push('  classDef todo fill:#fff,stroke:#475569')
  return lines.join('\n')
}
