#!/usr/bin/env node
// PreToolUse(Write|Edit|MultiEdit|NotebookEdit): protect the oracle, the spec, the guardrails, secrets and generated files.
import { readInput, block, allow, relPath, humanOverride } from './lib.mjs'

const input = readInput()
const ti = input.tool_input ?? {}
const target = ti.file_path ?? ti.path ?? ti.notebook_path
const rel = relPath(input, target)

if (target && rel === null) block(`Blocked: ${target} is outside the project.`)
if (!rel) allow()

const PROTECTED = [
  [/^\.env(\..*)?$/, 'secrets file'],
  [/^data\//, 'private real data (person-only, task T4d)'],
  [/^docs\/(prd|brain)\.md$/, 'the spec. Propose changes in docs/proposals/<date>-<topic>.md for the person to apply'],
  [/^evals\/golden\//, 'the oracle. Write a proposal in docs/proposals/ instead; a person edits golden cases'],
  [/^\.claude\/(settings(\.local)?\.json|hooks\/)/, 'the guardrails themselves'],
  [/^public\/listings\.json$/, 'generated file. Use `npm run dev:fixtures` or the publish script'],
  [/^docs\/graph\/(code-graph\.json|traceability\.md|tasks\.mmd)$/, 'generated file. Run the script that makes it'],
  [/^docs\/graph\/tasks\.json$/, 'change task status with `node scripts/task.mjs set`; structural edits are the orchestrator\'s, so say `VSNP_ALLOW_PROTECTED=1` was set by the person'],
]

if (!humanOverride()) {
  for (const [re, why] of PROTECTED) if (re.test(rel)) block(`Blocked by guard-paths: ${rel} is ${why}.`)
}

// The orchestrator plans and delegates; it never writes product code. Best effort: only enforced when
// Claude Code reports which agent is acting.
const agent = input.agent_type ?? input.agent_name ?? input.subagent_type
if (agent === 'orchestrator' && /^(src|tests|scripts|evals|supabase|\.github)\//.test(rel)) {
  block(`Blocked: the orchestrator does not edit ${rel}. Delegate it with a task card (node scripts/task.mjs card <id>).`)
}

const text = String(ti.content ?? ti.new_string ?? (Array.isArray(ti.edits) ? ti.edits.map((e) => e.new_string).join('\n') : ''))
if (/^src\//.test(rel) && /service[_-]?role/i.test(text)) block('Blocked: browser code must never contain a service-role key. Use the anon key; publishing runs in CI.')
for (const m of text.matchAll(/(?:\+92[\s-]?|\b0)3\d{2}[\s-]?\d{7}\b/g)) {
  if (!/0{7}/.test(m[0].replace(/\D/g, ''))) block(`Blocked: "${m[0]}" looks like a real phone number. Fakes need seven zeros in a row, e.g. +923000000001.`)
}
allow()
