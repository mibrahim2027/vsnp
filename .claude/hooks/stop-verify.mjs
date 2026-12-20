#!/usr/bin/env node
// Stop: before Claude ends a turn that changed files, run `node scripts/verify.mjs --fast`.
// If it fails, block the stop and hand back the failures. Loop guard: after 2 blocked stops in a row,
// let it stop and leave a note in docs/STATE.md, so a person can look.
import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync, existsSync, appendFileSync } from 'node:fs'
import { join } from 'node:path'
import { readInput, projectDir } from './lib.mjs'

const input = readInput()
const root = projectDir(input)
const counter = join(root, '.claude', '.stop-attempts')
const attempts = existsSync(counter) ? Number(readFileSync(counter, 'utf8')) || 0 : 0

if (process.env.VSNP_SKIP_STOP_VERIFY === '1') process.exit(0)

// Nothing changed since the last commit? Nothing to verify.
try {
  const dirty = execFileSync('git', ['status', '--porcelain'], { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim()
  if (!dirty) { writeFileSync(counter, '0'); process.exit(0) }
} catch { /* not a git repo: verify anyway */ }

let output = ''
let ok = true
try {
  output = execFileSync(process.execPath, [join(root, 'scripts', 'verify.mjs'), '--fast'], { cwd: root, encoding: 'utf8', timeout: 170000, stdio: ['ignore', 'pipe', 'pipe'] })
} catch (e) {
  ok = false
  output = `${e.stdout ?? ''}${e.stderr ?? ''}` || e.message
}

if (ok) { writeFileSync(counter, '0'); process.exit(0) }

const tail = output.trim().split('\n').slice(-40).join('\n')
if (attempts >= 2 || (input.stop_hook_active === true && attempts >= 1)) {
  writeFileSync(counter, '0')
  const state = join(root, 'docs', 'STATE.md')
  if (existsSync(state)) appendFileSync(state, `- ${new Date().toISOString().slice(0, 16).replace('T', ' ')} VERIFY FAILING after ${attempts + 1} stops; a person needs to look. First failure: ${tail.split('\n').find((l) => /fail|problem|error/i.test(l)) ?? 'see npm run verify:fast'}\n`)
  process.exit(0)
}
writeFileSync(counter, String(attempts + 1))
process.stdout.write(JSON.stringify({
  decision: 'block',
  reason: `verify --fast failed (stop attempt ${attempts + 1} of 3). Fix this before finishing, or explain why it cannot be fixed now:\n${tail}`,
}))
process.exit(0)
