#!/usr/bin/env node
// PreToolUse(Bash): refuse commands that destroy work, leak secrets, touch private data or skip the gates.
import { readInput, block, allow } from './lib.mjs'

const input = readInput()
const cmd = String(input.tool_input?.command ?? '')
const c = cmd.replace(/\s+/g, ' ')

const RULES = [
  [/\bgit\s+push\b.*(\s--force\b|\s-f\b|--force-with-lease)/, 'force push. Ask the person.'],
  [/\bgit\s+reset\s+--hard\b/, 'hard reset throws away work. Use git stash, or ask the person.'],
  [/\bgit\s+(clean)\s+-[a-z]*f/, 'git clean deletes untracked files. Ask the person.'],
  [/\bgit\s+(commit|push)\b.*--no-verify\b/, '--no-verify skips the gates. Fix the failure instead.'],
  [/\bgit\s+add\b.*(\s|^)(-A|--all|\.)(\s|$)/, 'blanket git add. Add the files you changed by name, so data/ and .env can never slip in.'],
  [/\bgit\s+add\b.*\b(data\/|\.env)/, 'private files (data/, .env) must never be committed.'],
  [/\b(cat|less|more|head|tail|type|bat|cp|mv|scp|grep|rg|sed|awk|node|python3?)\b[^|;&]*(?:^|[\s"'=])(?:\.\/)?(\.env\b|data\/)/, 'reading or moving .env or data/ is off limits for agents. The person runs real-data steps (task T4d).'],
  [/\b(printenv|env)\b\s*($|\|)|\becho\s+\$\{?\w*(KEY|SECRET|TOKEN|PASSWORD)/i, 'printing secrets.'],
  [/\bcurl\b[^|]*\|\s*(ba|z)?sh\b|\bwget\b[^|]*\|\s*(ba|z)?sh\b/, 'piping a download into a shell.'],
  [/\bnpm\s+publish\b/, 'publishing a package is not part of this project.'],
  [/\bsupabase\s+(db\s+(reset|push)|projects?\s+delete)\b/, 'changing the live database is a person-approved step.'],
  [/\b(drop|truncate)\s+table\b/i, 'destructive SQL. Ask the person.'],
  [/\bwrangler\s+pages\s+(deploy|publish)\b|\bvercel\s+(--prod|deploy)\b/, 'deploys go through the GitHub workflow only (task T9a).'],
  [/(sed\s+-i|perl\s+-i|\btee\b|>>?)[^|;&]*(\.claude\/(settings|hooks)|settings\.json)|(\.claude\/(settings|hooks)|settings\.json)[^|;&]*(>>?|\btee\b)/, 'editing the guardrails from the shell.'],
  [/\bchmod\s+-x\b.*\.claude\/hooks/, 'disabling hooks.'],
]

// Recursive delete: every target must be a throwaway build folder.
const SAFE_RM = /^(\.\/)?(node_modules|dist|coverage|\.vite|tmp|build)(\/.*)?$/
for (const seg of c.split(/&&|\|\||;|\|/)) {
  const words = seg.trim().split(' ')
  const i = words.indexOf('rm')
  if (i < 0) continue
  const args = words.slice(i + 1)
  const recursive = args.some((a) => /^-[a-zA-Z]*[rR]/.test(a) || a === '--recursive')
  const targets = args.filter((a) => !a.startsWith('-'))
  if (recursive && targets.some((t) => !SAFE_RM.test(t))) block(`Blocked by .claude/hooks/guard-bash.mjs: recursive delete of ${targets.join(' ')}. Only node_modules, dist, coverage, .vite, tmp or build may be removed recursively; ask the person for anything else.`)
}

for (const [re, why] of RULES) if (re.test(c)) block(`Blocked by .claude/hooks/guard-bash.mjs: ${why}\nCommand: ${cmd.slice(0, 200)}`)
allow()
