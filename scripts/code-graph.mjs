#!/usr/bin/env node
// Code graph + architecture boundaries.
//   node scripts/code-graph.mjs --check            fail on boundary violations
//   node scripts/code-graph.mjs --write            also write docs/graph/code-graph.json
//   node scripts/code-graph.mjs --why src/x.ts     who imports it, what it imports
import { writeFileSync, readFileSync, existsSync } from 'node:fs'
import { join, dirname, posix as ppath } from 'node:path'
import { parseArgs, rootFrom, walk } from './lib/common.mjs'

const { flags } = parseArgs()
const root = rootFrom(import.meta.url, flags)

// Layer rules: a file under `from` may import (relative) only files under one of `allow`.
const RULES = [
  { from: 'src/domain/', allow: ['src/domain/'], note: 'domain is pure logic' },
  { from: 'src/components/', allow: ['src/domain/', 'src/components/', 'src/theme'], note: 'components never reach into pages or data' },
  { from: 'src/pages/', allow: ['src/domain/', 'src/components/', 'src/pages/', 'src/data'], note: 'pages compose components' },
  { from: 'src/data', allow: ['src/domain/'], note: 'data loading depends on domain types only' },
  { from: 'scripts/', allow: ['src/domain/', 'scripts/'], note: 'build scripts reuse domain, never UI' },
]
const DOMAIN_BANNED_PKGS = ['react', 'react-dom', 'react-router-dom', 'maplibre-gl', '@supabase/supabase-js']
const FORBIDDEN_IN_SRC = [/SERVICE_ROLE/i, /service_role/]
const CODE = ['.ts', '.tsx', '.mjs', '.js']
const IMPORT_RE = /(?:import|export)\s[^'"`]*?from\s*['"]([^'"]+)['"]|import\s*['"]([^'"]+)['"]|import\(\s*['"]([^'"]+)['"]\s*\)|require\(\s*['"]([^'"]+)['"]\s*\)/g

const files = []
for (const dir of ['src', 'scripts']) for (const f of walk(root, dir, { exts: CODE })) files.push(f)
const fileSet = new Set(files)

function resolveRel(from, spec) {
  const base = ppath.normalize(ppath.join(dirname(from), spec))
  const stem = base.replace(/\.(m?js|tsx?)$/, '')
  for (const cand of [base, ...CODE.map((e) => stem + e), ...CODE.map((e) => `${base}/index${e}`)]) if (fileSet.has(cand)) return cand
  return null
}

const nodes = {}
const violations = []
for (const f of files) {
  const text = readFileSync(join(root, f), 'utf8')
  const imports = []
  const packages = new Set()
  for (const m of text.matchAll(IMPORT_RE)) {
    const spec = m[1] ?? m[2] ?? m[3] ?? m[4]
    if (spec.startsWith('.')) {
      const target = resolveRel(f, spec)
      if (target) imports.push(target)
      else if (!/\.(css|json|svg|png|woff2?)$/.test(spec)) violations.push(`${f}: cannot resolve import "${spec}"`)
    } else packages.add(spec.startsWith('@') ? spec.split('/').slice(0, 2).join('/') : spec.split('/')[0])
  }
  nodes[f] = { imports: [...new Set(imports)], packages: [...packages] }

  const rule = RULES.find((r) => f.startsWith(r.from))
  if (rule) {
    for (const t of nodes[f].imports) {
      if (!rule.allow.some((a) => t.startsWith(a))) violations.push(`${f} imports ${t}: ${rule.from} may only import ${rule.allow.join(', ')} (${rule.note})`)
    }
  }
  if (f.startsWith('src/domain/')) {
    for (const p of packages) if (DOMAIN_BANNED_PKGS.includes(p)) violations.push(`${f} imports package "${p}": domain code must stay framework-free`)
  }
  if (f.startsWith('src/')) {
    for (const re of FORBIDDEN_IN_SRC) if (re.test(text)) violations.push(`${f} mentions a service-role secret; browser code may only use the anon key`)
  }
}

// cycles between files
const color = {}
const dfs = (n, path) => {
  if (color[n] === 2) return
  if (color[n] === 1) { violations.push(`import cycle: ${[...path.slice(path.indexOf(n)), n].join(' -> ')}`); return }
  color[n] = 1
  for (const m of nodes[n].imports) dfs(m, [...path, n])
  color[n] = 2
}
for (const n of Object.keys(nodes)) dfs(n, [])

const dependents = {}
for (const [f, n] of Object.entries(nodes)) for (const t of n.imports) (dependents[t] ??= []).push(f)

if (flags.why) {
  const f = flags.why
  if (!nodes[f]) { console.error(`code-graph: ${f} is not a known source file`); process.exit(1) }
  console.log(`${f}\n  imports:      ${nodes[f].imports.join(', ') || '-'}\n  packages:     ${nodes[f].packages.join(', ') || '-'}\n  imported by:  ${(dependents[f] ?? []).join(', ') || '-'}`)
  process.exit(0)
}

if (flags.write) {
  const out = { generated: 'by scripts/code-graph.mjs; do not edit', nodes: Object.fromEntries(Object.entries(nodes).map(([k, v]) => [k, { ...v, importedBy: dependents[k] ?? [] }])) }
  writeFileSync(join(root, 'docs', 'graph', 'code-graph.json'), `${JSON.stringify(out, null, 2)}\n`)
}

if (violations.length) {
  console.error(`code-graph: ${violations.length} boundary problem(s)`)
  for (const v of violations) console.error(`  - ${v}`)
  process.exit(1)
}
console.log(`code-graph: ok, ${files.length} files${files.length ? '' : ' (no source yet)'}`)
