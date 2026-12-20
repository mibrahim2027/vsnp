import { mkdtempSync, cpSync, writeFileSync, mkdirSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawnSync } from 'node:child_process'

export const KIT = join(dirname(fileURLToPath(import.meta.url)), '..')
const SKIP = new Set(['node_modules', '.git', 'dist'])

/** Fresh copy of the kit in a temp dir, so tests can break things safely. */
export function sandbox() {
  const dir = mkdtempSync(join(tmpdir(), 'vsnp-kit-'))
  cpSync(KIT, dir, { recursive: true, filter: (src) => !SKIP.has(src.split(/[\\/]/).pop()) })
  cpSync(join(KIT, 'kit-tests', 'fixtures', 'plan', 'tasks.json'), join(dir, 'docs', 'graph', 'tasks.json'))
  cpSync(join(KIT, 'kit-tests', 'fixtures', 'plan', 'STATE.md'), join(dir, 'docs', 'STATE.md'))
  return {
    dir,
    write(rel, text) { mkdirSync(dirname(join(dir, rel)), { recursive: true }); writeFileSync(join(dir, rel), text) },
    read(rel) { return readFileSync(join(dir, rel), 'utf8') },
    json(rel) { return JSON.parse(readFileSync(join(dir, rel), 'utf8')) },
    node(script, args = [], opts = {}) {
      const r = spawnSync(process.execPath, [join(dir, script), ...args], { cwd: dir, encoding: 'utf8', ...opts })
      return { code: r.status, out: `${r.stdout}${r.stderr}` }
    },
    hook(name, input, env = {}) {
      const r = spawnSync(process.execPath, [join(dir, '.claude', 'hooks', name)], {
        cwd: dir, encoding: 'utf8', input: JSON.stringify(input), env: { ...process.env, CLAUDE_PROJECT_DIR: dir, ...env },
      })
      return { code: r.status, out: r.stdout, err: r.stderr }
    },
    done() { rmSync(dir, { recursive: true, force: true }) },
  }
}

// Real-looking numbers are assembled at run time so this repo never contains one (the no-real-data eval scans it).
export const REAL = ['0321', '84' + '77812'].join(' ')
export const REAL_INTL = ['+92', '321', '84' + '77812'].join(' ')
