#!/usr/bin/env node
// PostToolUse(Write|Edit|MultiEdit): fast feedback right after an edit.
//   1. architecture boundaries (always, milliseconds)
//   2. related unit tests, when vitest is installed (seconds)
// Failure output goes back to Claude so it fixes the problem in the same turn.
import { execFileSync } from 'node:child_process'
import { join } from 'node:path'
import { readInput, relPath, projectDir, has } from './lib.mjs'

const input = readInput()
const ti = input.tool_input ?? {}
const rel = relPath(input, ti.file_path ?? ti.path)
if (!rel || !/^(src|scripts|tests)\/.*\.(m?[jt]sx?)$/.test(rel)) process.exit(0)

const root = projectDir(input)
const problems = []
const run = (cmd, args, label, timeout) => {
  try {
    execFileSync(cmd, args, { cwd: root, encoding: 'utf8', timeout, stdio: ['ignore', 'pipe', 'pipe'], shell: process.platform === 'win32' && cmd !== process.execPath })
  } catch (e) {
    const text = `${e.stdout ?? ''}${e.stderr ?? ''}`.trim().split('\n').slice(-25).join('\n')
    problems.push(`${label} failed after editing ${rel}:\n${text || e.message}`)
  }
}

run(process.execPath, [join(root, 'scripts', 'code-graph.mjs'), '--check'], 'Boundary check', 15000)
if (process.env.VSNP_SKIP_RELATED_TESTS !== '1' && has(input, 'node_modules/.bin/vitest')) {
  run(join(root, 'node_modules', '.bin', 'vitest'), ['related', rel, '--run', '--passWithNoTests', '--reporter=dot'], 'Related tests', 90000)
}

if (problems.length) {
  process.stderr.write(`${problems.join('\n\n')}\n`)
  process.exit(2)
}
process.exit(0)
