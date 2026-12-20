#!/usr/bin/env node
// One command that answers "is the repo healthy?". Cross-platform; used by people, agents, the Stop hook and CI.
//   node scripts/verify.mjs --fast    graph, trace, boundaries, evals            (~1 s)
//   node scripts/verify.mjs           + kit tests, typecheck, app tests, build    (once the app exists)
import { spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { parseArgs, rootFrom } from './lib/common.mjs'

const { flags } = parseArgs()
const root = rootFrom(import.meta.url, flags)
const node = process.execPath
const bin = (n) => join(root, 'node_modules', '.bin', process.platform === 'win32' ? `${n}.cmd` : n)
const has = (p) => existsSync(join(root, p))

const steps = [
  ['graph', node, ['scripts/graph.mjs']],
  ['trace', node, ['scripts/trace.mjs']],
  ['boundaries', node, ['scripts/code-graph.mjs', '--check', '--write']],
  ['evals', node, ['evals/run.mjs']],
]
if (!flags.fast) {
  steps.push(['kit-tests', node, ['--test', 'kit-tests/*.test.mjs', '--test-skip-pattern=^(guard-paths|session-context|post-edit|stop-verify)']])
  if (has('tsconfig.json') && existsSync(bin('tsc'))) steps.push(['typecheck', bin('tsc'), ['--noEmit', '-p', '.']])
  if (existsSync(bin('vitest'))) steps.push(['app-tests', bin('vitest'), ['run', '--passWithNoTests']])
  if (existsSync(bin('vite'))) steps.push(['build', bin('vite'), ['build']])
}

let failed = 0
for (const [name, cmd, args] of steps) {
  const t = Date.now()
  const r = spawnSync(cmd, args, { cwd: root, encoding: 'utf8', shell: process.platform === 'win32' && cmd !== node })
  const ok = r.status === 0
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name.padEnd(11)} ${Date.now() - t} ms`)
  if (!ok) {
    failed++
    const text = `${r.stdout ?? ''}${r.stderr ?? ''}`.trim().split('\n').slice(-30)
    for (const l of text) console.log(`      ${l}`)
  }
}
console.log(failed ? `verify: ${failed} step(s) failing` : `verify: ok${flags.fast ? ' (fast)' : ''}`)
process.exit(failed ? 1 : 0)
