#!/usr/bin/env node
// Deterministic eval suite. `node evals/run.mjs [--only id] [--json] [--root dir]`
// Exit 1 if any check fails. Skipped checks (nothing to look at yet) do not fail the run.
import { parseArgs, rootFrom } from '../scripts/lib/common.mjs'
import { checks } from './checks/index.mjs'

const { flags } = parseArgs()
const root = rootFrom(import.meta.url, flags)
const picked = flags.only ? checks.filter((c) => c.id === flags.only) : checks
if (!picked.length) { console.error(`evals: no check "${flags.only}"`); process.exit(1) }

const results = picked.map((c) => {
  try { return { id: c.id, layer: c.layer, ...c.run(root) } } catch (e) { return { id: c.id, layer: c.layer, status: 'fail', details: [`check crashed: ${e.message}`] } }
})

if (flags.json) console.log(JSON.stringify(results, null, 2))
else {
  for (const r of results) {
    console.log(`${r.status.toUpperCase().padEnd(4)}  ${r.id.padEnd(15)} ${r.layer}`)
    const show = r.status === 'fail' ? r.details.slice(0, 15) : r.details.slice(0, 1)
    for (const d of show) console.log(`      ${d}`)
    if (r.status === 'fail' && r.details.length > 15) console.log(`      ... ${r.details.length - 15} more`)
  }
}
const failed = results.filter((r) => r.status === 'fail')
if (!flags.json) console.log(failed.length ? `evals: ${failed.length} failing` : 'evals: ok')
process.exit(failed.length ? 1 : 0)
