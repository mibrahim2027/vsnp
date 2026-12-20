#!/usr/bin/env node
// Orchestrator's control panel.
//   node scripts/task.mjs ready
//   node scripts/task.mjs card <id>            task card to paste into a subagent prompt
//   node scripts/task.mjs set <id> <status> [note...]
//   node scripts/task.mjs show <id>
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { parseArgs, rootFrom, read, section, tableRow, trunc, exists } from './lib/common.mjs'
import { loadTasks, saveTasks, ready, conflicts, canTransition, STATUSES, agentNames, byId } from './lib/tasks.mjs'

const { flags, rest } = parseArgs()
const root = rootFrom(import.meta.url, flags)
const [cmd, id, ...more] = rest
const doc = loadTasks(root)
const map = byId(doc)
const die = (m) => { console.error(m); process.exit(1) }
const need = () => map.get(id) ?? die(`unknown task "${id}"`)

const MODEL = { orchestrator: 'opus', architect: 'opus', 'safety-reviewer': 'opus', implementer: 'sonnet', reviewer: 'sonnet', 'chore-runner': 'haiku', scout: 'haiku', 'eval-runner': 'haiku', human: 'a person' }
const CTX_CAP = 6000

function excerpt(ref) {
  const [file, selector] = ref.split(/[#@]/)
  const kind = ref.includes('@') && !ref.includes('#') ? '@' : '#'
  if (!exists(root, file)) return `### ${ref}\n[missing file ${file}]`
  const text = read(root, file)
  if (!selector) return `### ${ref}\n${trunc(text, CTX_CAP)}`
  const body = kind === '@' ? tableRow(text, selector) : section(text, selector)
  return `### ${ref}\n${body ? trunc(body, CTX_CAP) : `[no match for "${selector}" in ${file}]`}`
}

function card(t) {
  const out = []
  out.push(`# TASK ${t.id}: ${t.title}`)
  out.push(`Phase ${t.phase} | you are: ${t.agent} (${MODEL[t.agent] ?? '?'}) | review after: ${t.review}`)
  out.push('', '## Acceptance (all must be true)', ...t.acceptance.map((a) => `- ${a}`))
  out.push('', '## You may change only', ...(t.files?.length ? t.files.map((f) => `- ${f}`) : ['- (nothing: report only)']))
  if (t.tests?.length) out.push('', '## Tests that must pass', ...t.tests.map((x) => `- ${x}`))
  if (t.evals?.length) out.push('', '## Evals that must pass', ...t.evals.map((x) => `- ${x}  (npm run evals)`))
  out.push('', '## Hard rules', '- Unknown stays unknown: blank hours/species are never "closed"/"no".', '- Never put private fields in public output. Fakes only: no real phone numbers, names or comments.', '- Do not edit protected files (docs/prd.md, docs/brain.md, evals/golden/**, .claude/**). Propose instead.', '- Test first, then code. Run `npm run verify:fast` before you report.')
  out.push('', '## Context (already extracted; do not go hunting)')
  const refs = [...(t.context ?? [])]
  if (['implementer', 'reviewer', 'safety-reviewer'].includes(t.agent) || t.review !== 'none') refs.push('docs/implementation-plan.md#Global Constraints')
  for (const r of refs) out.push(excerpt(r))
  out.push('', '## Report back (max 150 words, no code dumps)', '- Done / not done, per acceptance line', '- Files changed', '- Commands run and their result (pass/fail counts)', '- Anything you were unsure about, or had to assume', '- If stuck after 3 tries: stop and say what you tried')
  return out.join('\n')
}

switch (cmd) {
  case 'ready': {
    const r = ready(doc)
    if (!r.length) console.log('nothing ready')
    for (const t of r) console.log(`${t.id}\t${t.agent}\treview:${t.review}\t${t.title}`)
    const c = conflicts(r)
    if (c.length) console.log(`not parallel-safe: ${c.map((p) => p.join('+')).join(', ')}`)
    break
  }
  case 'show':
    console.log(JSON.stringify(need(), null, 2))
    break
  case 'card': {
    const t = need()
    if (t.agent === 'human') die(`${t.id} is a human task; nothing to delegate`)
    console.log(card(t))
    break
  }
  case 'set': {
    const t = need()
    const to = more[0]
    if (!STATUSES.includes(to)) die(`status must be one of ${STATUSES.join(', ')}`)
    const bad = canTransition(t, to)
    if (bad) die(bad)
    if (to === 'doing') {
      const open = (t.deps ?? []).filter((d) => map.get(d).status !== 'done')
      if (open.length) die(`${t.id} waits on ${open.join(', ')}`)
    }
    t.status = to
    saveTasks(root, doc)
    const stamp = new Date().toISOString().slice(0, 16).replace('T', ' ')
    const line = `- ${stamp} ${t.id} -> ${to}${more.length > 1 ? `: ${more.slice(1).join(' ')}` : ''}`
    const p = join(root, 'docs', 'STATE.md')
    let s = existsSync(p) ? readFileSync(p, 'utf8') : '# State\n'
    if (!/^## Log\s*$/m.test(s)) s = `${s.trimEnd()}\n\n## Log\n`
    writeFileSync(p, `${s.trimEnd()}\n${line}\n`)
    console.log(line)
    break
  }
  default:
    die('usage: task.mjs ready | show <id> | card <id> | set <id> <status> [note]')
}
