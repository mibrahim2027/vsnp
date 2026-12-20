// E2: nothing private reaches anything a visitor can download.
// Two nets: (1) forbidden keys anywhere in public JSON; (2) canary strings (CANARY_...) planted in test inputs
// must never show up in built or public files.
import { exists, read, walk } from '../../scripts/lib/common.mjs'

export const FORBIDDEN_KEYS = ['privateComment', 'comment', 'comments', 'rating', 'ratings', 'consent', 'published', 'contact', 'report', 'reports', 'submission', 'submissions', 'rawComment', 'sourceRow', 'email', 'reporterPhone']

function keysDeep(v, path = '$', out = []) {
  if (Array.isArray(v)) v.forEach((x, i) => keysDeep(x, `${path}[${i}]`, out))
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) { out.push([k, `${path}.${k}`]); keysDeep(x, `${path}.${k}`, out) }
  return out
}

export default {
  id: 'privacy-canary',
  layer: 'E2 data',
  run(root) {
    const details = []
    let looked = 0
    for (const f of ['fixtures/listings.fake.json', 'public/listings.json']) {
      if (!exists(root, f)) continue
      looked++
      try {
        for (const [k, p] of keysDeep(JSON.parse(read(root, f)))) if (FORBIDDEN_KEYS.includes(k)) details.push(`${f}: private key at ${p}`)
      } catch (e) { details.push(`${f}: invalid JSON (${e.message})`) }
    }
    const pub = [...walk(root, 'public'), ...walk(root, 'dist', { skip: new Set(['node_modules']) })]
    for (const f of pub) {
      if (!/\.(json|js|html|css|txt|xml|webmanifest)$/.test(f)) continue
      looked++
      if (read(root, f).includes('CANARY_')) details.push(`${f}: contains a CANARY_ string (test-only private data leaked into a public file)`)
    }
    if (!looked) return { status: 'skip', details: ['no public files yet'] }
    return { status: details.length ? 'fail' : 'pass', details: details.length ? details : [`scanned ${looked} public file(s)`] }
  },
}
