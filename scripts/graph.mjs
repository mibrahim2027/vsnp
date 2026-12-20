#!/usr/bin/env node
// Task graph check. `node scripts/graph.mjs [--ready] [--mermaid [--write]] [--root dir]`
import { writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { parseArgs, rootFrom } from './lib/common.mjs'
import { loadTasks, validate, agentNames, ready, conflicts, mermaid } from './lib/tasks.mjs'

const { flags } = parseArgs()
const root = rootFrom(import.meta.url, flags)
const doc = loadTasks(root)
const errors = validate(doc, { agents: agentNames(root) })

if (errors.length) {
  console.error(`graph: ${errors.length} problem(s)`)
  for (const e of errors) console.error(`  - ${e}`)
  process.exit(1)
}

if (flags.mermaid) {
  const out = mermaid(doc)
  if (flags.write) {
    writeFileSync(join(root, 'docs', 'graph', 'tasks.mmd'), `${out}\n`)
    console.log('graph: wrote docs/graph/tasks.mmd')
  } else console.log(out)
} else if (flags.ready) {
  const r = ready(doc)
  if (!r.length) console.log('graph: nothing ready (everything is done, blocked, or waiting on a dependency)')
  for (const t of r) console.log(`${t.id}\t${t.agent}\treview:${t.review}\t${t.title}`)
  const c = conflicts(r)
  if (c.length) console.log(`graph: do NOT run in parallel (shared files): ${c.map((p) => p.join('+')).join(', ')}`)
} else {
  const count = {}
  for (const t of doc.tasks) count[t.status] = (count[t.status] ?? 0) + 1
  console.log(`graph: ok, ${doc.tasks.length} tasks, ${doc.phases.length} phases, ${Object.entries(count).map(([k, v]) => `${k}=${v}`).join(' ')}`)
}
