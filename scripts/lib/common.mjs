// Shared helpers for kit scripts. Zero dependencies, Node 20+.
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs'
import { resolve, dirname, join, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const VALUE_FLAGS = new Set(['root', 'only', 'why', 'file'])

export function parseArgs(argv = process.argv.slice(2)) {
  const flags = {}
  const rest = []
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]
    if (a.startsWith('--')) {
      const k = a.slice(2)
      if (VALUE_FLAGS.has(k) && argv[i + 1] !== undefined) flags[k] = argv[++i]
      else flags[k] = true
    } else rest.push(a)
  }
  return { flags, rest }
}

/** Repo root: --root flag, else `up` directories above the calling script. */
export function rootFrom(metaUrl, flags = {}, up = 1) {
  if (flags.root) return resolve(flags.root)
  let d = dirname(fileURLToPath(metaUrl))
  for (let i = 0; i < up; i++) d = dirname(d)
  return d
}

export const posix = (p) => p.split(sep).join('/')

const SKIP_DIRS = new Set(['node_modules', '.git', 'dist', 'build', '.vite', 'coverage', 'data'])

/** Yield repo-relative posix paths of files under `dir`, skipping heavy/private dirs. */
export function* walk(root, dir = '', { exts = null, skip = SKIP_DIRS } = {}) {
  const abs = join(root, dir)
  if (!existsSync(abs)) return
  for (const name of readdirSync(abs)) {
    if (skip.has(name)) continue
    const rel = dir ? `${dir}/${name}` : name
    const st = statSync(join(root, rel))
    if (st.isDirectory()) yield* walk(root, rel, { exts, skip })
    else if (!exts || exts.some((e) => name.endsWith(e))) yield rel
  }
}

export const read = (root, rel) => readFileSync(join(root, rel), 'utf8')
export const exists = (root, rel) => existsSync(join(root, rel))

/** Minimal frontmatter reader: single-line `key: value` pairs only. */
export function parseFrontmatter(text) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(text)
  if (!m) return { data: null, body: text }
  const data = {}
  for (const line of m[1].split(/\r?\n/)) {
    const k = /^([A-Za-z][\w-]*):\s*(.*)$/.exec(line)
    if (k) data[k[1]] = k[2].trim()
  }
  return { data, body: text.slice(m[0].length) }
}
export const csv = (v) => (v ?? '').split(',').map((s) => s.trim()).filter(Boolean)

/** Markdown section by heading prefix (case-insensitive). Ignores `#` inside code fences. */
export function section(text, heading) {
  const lines = text.split('\n')
  const want = heading.trim().toLowerCase()
  let fence = false
  let start = -1
  let level = 0
  for (let i = 0; i < lines.length; i++) {
    if (/^\s*```/.test(lines[i])) { fence = !fence; continue }
    if (fence) continue
    const m = /^(#{1,6})\s+(.*)$/.exec(lines[i])
    if (m && m[2].trim().toLowerCase().startsWith(want)) { start = i; level = m[1].length; break }
  }
  if (start < 0) return null
  fence = false
  let end = lines.length
  for (let i = start + 1; i < lines.length; i++) {
    if (/^\s*```/.test(lines[i])) { fence = !fence; continue }
    if (fence) continue
    const m = /^(#{1,6})\s/.exec(lines[i])
    if (m && m[1].length <= level) { end = i; break }
  }
  return lines.slice(start, end).join('\n').trim()
}

/** Markdown table row whose first cell equals `id`. */
export function tableRow(text, id) {
  const re = new RegExp(`^\\|\\s*${id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*\\|.*$`, 'm')
  const m = re.exec(text)
  return m ? m[0] : null
}

export function trunc(s, max) {
  return s.length <= max ? s : `${s.slice(0, max)}\n[... truncated at ${max} chars; open the file for the rest]`
}
export { relative, join, resolve }
