#!/usr/bin/env node
// SessionStart: plain stdout becomes context. Re-inject the live state after startup, /clear and compaction,
// so nothing important lives only in the conversation.
import { readFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { execFileSync } from 'node:child_process'
import { readInput, projectDir } from './lib.mjs'

const input = readInput()
const root = projectDir(input)
const out = []
const source = input.source ?? 'startup'

out.push(`# VSNP session context (${source})`)
if (source === 'compact') out.push('The conversation was just compacted. Trust docs/STATE.md and the task graph over your memory of earlier turns.')

const state = join(root, 'docs', 'STATE.md')
if (existsSync(state)) {
  const s = readFileSync(state, 'utf8')
  const head = s.split('\n## Log')[0].trim().split('\n').slice(0, 45).join('\n')
  const log = (s.split('\n## Log')[1] ?? '').trim().split('\n').filter(Boolean).slice(-5)
  out.push('', head)
  if (log.length) out.push('', 'Last log lines:', ...log)
}

try {
  const ready = execFileSync(process.execPath, [join(root, 'scripts', 'task.mjs'), 'ready'], { cwd: root, encoding: 'utf8', timeout: 10000 }).trim()
  out.push('', 'Ready tasks (id, agent, review, title):', ready)
} catch (e) {
  out.push('', `Could not list ready tasks: ${String(e.stderr || e.message).split('\n')[0]}`)
}

const lessons = join(root, 'docs', 'LESSONS.md')
if (existsSync(lessons)) {
  const open = readFileSync(lessons, 'utf8').split('\n').filter((l) => /^- \[ \]/.test(l)).slice(0, 5)
  if (open.length) out.push('', 'Lessons not yet promoted to a test or hook:', ...open)
}
out.push('', 'Start with the next-task skill unless the person asked for something else.')
process.stdout.write(`${out.join('\n')}\n`)
