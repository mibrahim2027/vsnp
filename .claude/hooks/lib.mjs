// Shared hook helpers. Hooks get JSON on stdin and talk back through exit codes and stdout/stderr.
//   exit 0                       allow (stdout JSON, if any, is applied)
//   exit 2 + stderr              block (PreToolUse) / feed the reason back to Claude
import { readFileSync, existsSync } from 'node:fs'
import { join, resolve, relative, isAbsolute, sep } from 'node:path'

export function readInput() {
  try {
    const raw = readFileSync(0, 'utf8')
    return raw.trim() ? JSON.parse(raw) : {}
  } catch {
    return {}
  }
}

export const projectDir = (input) => resolve(process.env.CLAUDE_PROJECT_DIR || input.cwd || process.cwd())

/** Repo-relative posix path, or null when the path is outside the project. */
export function relPath(input, p) {
  if (!p) return null
  const root = projectDir(input)
  const abs = isAbsolute(p) ? p : join(input.cwd || root, p)
  const rel = relative(root, abs)
  if (rel.startsWith('..') || isAbsolute(rel)) return null
  return rel.split(sep).join('/')
}

export function block(reason) {
  process.stderr.write(`${reason}\n`)
  process.exit(2)
}

export const allow = () => process.exit(0)

/** Escape hatch for a person working by hand: VSNP_ALLOW_PROTECTED=1 claude ... */
export const humanOverride = () => process.env.VSNP_ALLOW_PROTECTED === '1'

export const has = (input, rel) => existsSync(join(projectDir(input), rel))
