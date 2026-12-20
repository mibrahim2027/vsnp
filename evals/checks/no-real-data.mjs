// E2: the repo holds fake data only. A Pakistani phone number counts as fake only if its digits
// contain seven zeros in a row (e.g. +923000000000, 0300 0000001). Anything else is treated as real.
import { exists, read, walk } from '../../scripts/lib/common.mjs'
import { execSync } from 'node:child_process'

const PATTERNS = [
  /\+92[\s-]?\d[\d\s-]{8,12}\d/g,
  /\b03\d{2}[\s-]?\d{7}\b/g,
  /\b0(?:21|22|41|42|51|52|55|61|71|81|91|99)[\s-]?\d{6,8}\b/g,
]
const EXTS = ['.md', '.json', '.ts', '.tsx', '.mjs', '.js', '.sql', '.yml', '.yaml', '.html', '.css', '.txt', '.csv']
export const isFake = (raw) => /0{7}/.test(raw.replace(/\D/g, ''))

export default {
  id: 'no-real-data',
  layer: 'E2 data',
  run(root) {
    const details = []
    let n = 0
    for (const f of walk(root, '', { exts: EXTS })) {
      n++
      const text = read(root, f)
      for (const re of PATTERNS) {
        for (const m of text.matchAll(re)) if (!isFake(m[0])) details.push(`${f}: phone-like "${m[0]}" is not a fake number (needs 7 zeros in a row)`)
      }
    }
    if (exists(root, '.gitignore')) {
      const gi = read(root, '.gitignore')
      if (!/^\/?data\/?$/m.test(gi)) details.push('.gitignore must ignore data/')
      if (!/^\.env\*?$/m.test(gi)) details.push('.gitignore must ignore .env*')
    } else details.push('.gitignore missing')
    try {
      const tracked = execSync('git ls-files -- data .env .env.*', { cwd: root, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim()
      if (tracked) details.push(`private files are tracked by git: ${tracked.split('\n').join(', ')}`)
    } catch { /* not a git repo yet */ }
    return { status: details.length ? 'fail' : 'pass', details: details.length ? details : [`scanned ${n} file(s)`] }
  },
}
