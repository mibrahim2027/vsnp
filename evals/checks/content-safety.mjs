// E3: user-facing text stays inside the safety decisions (docs/brain.md R1, R2, R6; docs/DECISIONS.md ADR-002, ADR-003).
import { exists, read, walk } from '../../scripts/lib/common.mjs'

const REQUIRED_EMERGENCY = 'Do not give food, medicine or home remedies unless a vet tells you to.'
const TEXT = ['.ts', '.tsx', '.html', '.css', '.json', '.md', '.js']

// [regex, why, allowed files]
const BANNED = [
  [/egg\s*yolk/i, 'home remedy (R2)'],
  [/\bcharcoal\b/i, 'home remedy (R2)'],
  [/induc\w*\s+vomit/i, 'home treatment (R2)'],
  [/hydrogen\s+peroxide/i, 'home treatment (R2)'],
  [/\b(?:IV|I\.V\.)\s*(?:drip|fluids?|line)s?\b|\bdrips?\s+at\s+home\b/i, 'home IV instructions (R2)'],
  [/\b(?:scammers?|hoarders?|black\s?list|red\s?list|name\s+and\s+shame)\b/i, 'public accusations (R1, ADR-002)', ['src/pages/Report.tsx']],
  [/[★☆]|\bstar\s+ratings?\b|\bratings?\b/i, 'no star ratings (R6)'],
]
const DOSAGE = /\b\d+(?:\.\d+)?\s?(?:mg|mcg|ml|cc|tsp|tbsp)\b/i

export default {
  id: 'content-safety',
  layer: 'E3 content',
  run(root) {
    const files = [...walk(root, 'src', { exts: TEXT }), ...walk(root, 'public', { exts: TEXT }), ...walk(root, 'dist', { exts: TEXT, skip: new Set(['node_modules']) })]
      .filter((f) => !/\.(test|spec)\.tsx?$/.test(f))
    if (!files.length) return { status: 'skip', details: ['no user-facing source yet'] }
    const details = []
    for (const f of files) {
      const text = read(root, f)
      for (const [re, why, allow = []] of BANNED) {
        if (allow.includes(f)) continue
        const m = re.exec(text)
        if (m) details.push(`${f}: "${m[0]}" (${why})`)
      }
      if (/(^|\/)(Emergency|emergency)[^/]*$|src\/content\//.test(f)) {
        const m = DOSAGE.exec(text)
        if (m) details.push(`${f}: dosage-like text "${m[0]}" (no dosing on emergency content)`)
      }
    }
    if (exists(root, 'src/pages/Emergency.tsx') && !read(root, 'src/pages/Emergency.tsx').includes(REQUIRED_EMERGENCY)) {
      details.push(`src/pages/Emergency.tsx: missing required sentence "${REQUIRED_EMERGENCY}"`)
    }
    return { status: details.length ? 'fail' : 'pass', details: details.length ? details : [`scanned ${files.length} file(s)`] }
  },
}
