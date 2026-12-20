// E0: the agent harness itself is intact: settings parse, hooks exist, agents are well formed,
// routing matches docs, CLAUDE.md stays short and every path it names exists.
import { readdirSync } from 'node:fs'
import { join } from 'node:path'
import { execFileSync } from 'node:child_process'
import { exists, read, parseFrontmatter, csv } from '../../scripts/lib/common.mjs'

export const ROUTING = {
  orchestrator: 'opus', architect: 'opus', 'safety-reviewer': 'opus',
  implementer: 'sonnet', reviewer: 'sonnet',
  'chore-runner': 'haiku', scout: 'haiku', 'eval-runner': 'haiku',
}
const READ_ONLY = ['architect', 'safety-reviewer', 'reviewer', 'scout', 'eval-runner']
const SPAWNERS = ['orchestrator']

export default {
  id: 'kit-integrity',
  layer: 'E0 harness',
  run(root) {
    const d = []
    // settings + hooks
    if (!exists(root, '.claude/settings.json')) d.push('.claude/settings.json missing')
    else {
      let s
      try { s = JSON.parse(read(root, '.claude/settings.json')) } catch (e) { d.push(`settings.json invalid JSON: ${e.message}`) }
      if (s) {
        if (s.agent !== 'orchestrator') d.push('settings.json "agent" must be "orchestrator"')
        for (const [event, groups] of Object.entries(s.hooks ?? {})) {
          for (const g of groups) for (const h of g.hooks ?? []) {
            const m = /\.claude\/hooks\/([\w.-]+\.mjs)/.exec(h.command ?? '')
            if (!m) continue
            const rel = `.claude/hooks/${m[1]}`
            if (!exists(root, rel)) d.push(`${event} hook ${rel} missing`)
            else try { execFileSync(process.execPath, ['--check', join(root, rel)], { stdio: 'pipe' }) } catch { d.push(`${rel} has a syntax error`) }
          }
        }
        for (const need of ['PreToolUse', 'PostToolUse', 'SessionStart', 'Stop']) if (!s.hooks?.[need]) d.push(`no ${need} hook configured`)
      }
    }
    // agents
    const dir = join(root, '.claude', 'agents')
    const seen = new Set()
    if (exists(root, '.claude/agents')) {
      for (const f of readdirSync(dir).filter((x) => x.endsWith('.md'))) {
        const { data, body } = parseFrontmatter(read(root, `.claude/agents/${f}`))
        if (!data) { d.push(`${f}: no frontmatter`); continue }
        const name = data.name
        seen.add(name)
        if (`${name}.md` !== f) d.push(`${f}: name "${name}" should match file name`)
        if (!data.description) d.push(`${f}: description required`)
        if (ROUTING[name] && data.model !== ROUTING[name]) d.push(`${f}: model ${data.model} but routing table says ${ROUTING[name]}`)
        if (!['opus', 'sonnet', 'haiku'].includes(data.model)) d.push(`${f}: model must be opus, sonnet or haiku`)
        const tools = csv(data.tools)
        if (!tools.length) d.push(`${f}: list tools explicitly (least privilege)`)
        if (READ_ONLY.includes(name) && tools.some((t) => ['Write', 'Edit', 'MultiEdit', 'NotebookEdit'].includes(t))) d.push(`${f}: ${name} must be read-only`)
        if (!SPAWNERS.includes(name) && tools.includes('Agent')) d.push(`${f}: only the orchestrator may spawn agents`)
        if (body.trim().length < 200) d.push(`${f}: system prompt too thin`)
      }
    }
    for (const n of Object.keys(ROUTING)) if (!seen.has(n)) d.push(`agent ${n} missing from .claude/agents`)
    // skills
    if (exists(root, '.claude/skills')) {
      for (const s of readdirSync(join(root, '.claude/skills'))) {
        const p = `.claude/skills/${s}/SKILL.md`
        if (!exists(root, p)) { d.push(`${p} missing`); continue }
        const { data } = parseFrontmatter(read(root, p))
        if (!data?.description) d.push(`${p}: description required`)
      }
    }
    // package.json must keep the harness scripts (T1 scaffolds Vite into this file)
    if (exists(root, 'package.json')) {
      const scripts = JSON.parse(read(root, 'package.json')).scripts ?? {}
      for (const n of ['verify', 'verify:fast', 'graph', 'trace', 'boundaries', 'evals', 'test:kit', 'task']) if (!scripts[n]) d.push(`package.json lost the "${n}" script`)
    } else d.push('package.json missing')
    // tasks reference real agents
    if (exists(root, 'docs/graph/tasks.json')) {
      for (const t of JSON.parse(read(root, 'docs/graph/tasks.json')).tasks) if (t.agent !== 'human' && !seen.has(t.agent)) d.push(`task ${t.id}: agent ${t.agent} has no definition`)
    }
    // CLAUDE.md: short, and every path it mentions exists
    if (!exists(root, 'CLAUDE.md')) d.push('CLAUDE.md missing')
    else {
      const c = read(root, 'CLAUDE.md')
      const lines = c.split('\n').length
      if (lines > 150) d.push(`CLAUDE.md is ${lines} lines; keep it under 150 and move detail to docs/`)
      for (const m of c.matchAll(/`((?:docs|scripts|evals|fixtures|\.claude)\/[\w./-]+?)`/g)) {
        const p = m[1].replace(/[#@].*$/, '')
        if (!p.includes('*') && !p.includes('<') && !exists(root, p)) d.push(`CLAUDE.md mentions ${p}, which does not exist`)
      }
    }
    return { status: d.length ? 'fail' : 'pass', details: d.length ? d : [`${seen.size} agents, settings and hooks ok`] }
  },
}
