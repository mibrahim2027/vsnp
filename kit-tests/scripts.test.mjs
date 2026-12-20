import { test } from 'node:test'
import assert from 'node:assert/strict'
import { sandbox } from './helpers.mjs'

test('graph: kit plan is valid and --ready only lists tasks whose deps are done', () => {
  const s = sandbox()
  assert.equal(s.node('scripts/graph.mjs').code, 0)
  const r = s.node('scripts/graph.mjs', ['--ready'])
  const tasks = s.json('docs/graph/tasks.json').tasks
  const done = new Set(tasks.filter((t) => t.status === 'done').map((t) => t.id))
  const ids = r.out.trim().split('\n').filter((l) => /^[A-Za-z0-9]+\t/.test(l)).map((l) => l.split('\t')[0])
  for (const id of ids) {
    const t = tasks.find((x) => x.id === id)
    assert.equal(t.status, 'todo', id)
    assert.ok((t.deps ?? []).every((d) => done.has(d)), `${id} has an unfinished dep`)
  }
  s.done()
})

test('graph: rejects cycles, missing deps, gates that skip tasks, phases that skip gates', () => {
  const cases = [
    [(d) => { d.tasks.find((t) => t.id === 'T1').deps = ['T2'] }, /cycle/],
    [(d) => { d.tasks.find((t) => t.id === 'T3').deps = ['NOPE'] }, /does not exist/],
    [(d) => { const g = d.tasks.find((t) => t.id === 'G1'); g.deps = g.deps.filter((x) => x !== 'T3') }, /gate G1 does not wait for T3/],
    [(d) => { d.tasks.find((t) => t.id === 'T4b').deps = [] }, /must depend, directly or not, on gate G1/],
    [(d) => { d.tasks.find((t) => t.id === 'T2').agent = 'ghost' }, /unknown agent ghost/],
  ]
  for (const [mutate, expected] of cases) {
    const s = sandbox()
    const d = s.json('docs/graph/tasks.json')
    mutate(d)
    s.write('docs/graph/tasks.json', JSON.stringify(d))
    const r = s.node('scripts/graph.mjs')
    assert.equal(r.code, 1, String(expected))
    assert.match(r.out, expected)
    s.done()
  }
})

test('graph: flags parallel tasks that share files', () => {
  const s = sandbox()
  const d = s.json('docs/graph/tasks.json')
  d.tasks.find((t) => t.id === 'T1').status = 'done'
  d.tasks.find((t) => t.id === 'T1f').files.push('src/domain/hours.ts')
  s.write('docs/graph/tasks.json', JSON.stringify(d))
  const r = s.node('scripts/graph.mjs', ['--ready'])
  assert.match(r.out, /do NOT run in parallel \(shared files\): T1f\+T2/)
  s.done()
})

test('trace: catches uncovered P0, unknown eval, dangling context', () => {
  const s = sandbox()
  const d = s.json('docs/graph/tasks.json')
  d.tasks.find((t) => t.id === 'T7').reqs = []
  d.tasks.find((t) => t.id === 'T2').evals = ['made-up-eval']
  d.tasks.find((t) => t.id === 'T5').context.push('docs/prd.md#No Such Heading')
  s.write('docs/graph/tasks.json', JSON.stringify(d))
  const r = s.node('scripts/trace.mjs')
  assert.equal(r.code, 1)
  assert.match(r.out, /F3 \(P0\) has no task/)
  assert.match(r.out, /unknown eval "made-up-eval"/)
  assert.match(r.out, /matches no heading/)
  s.done()
})

test('trace --matrix writes the traceability table', () => {
  const s = sandbox()
  assert.equal(s.node('scripts/trace.mjs', ['--matrix']).code, 0)
  assert.match(s.read('docs/graph/traceability.md'), /\| F5 \| P0 \| T2, T3 \|/)
  s.done()
})

test('task: card carries acceptance, files and extracted context', () => {
  const s = sandbox()
  const r = s.node('scripts/task.mjs', ['card', 'T2'])
  assert.equal(r.code, 0)
  assert.match(r.out, /# TASK T2/)
  assert.match(r.out, /src\/domain\/hours\.ts/)
  assert.match(r.out, /### Task 2: Coordinates, distance, hours/)
  assert.match(r.out, /\| F5 \|/)
  assert.match(r.out, /## Global Constraints/)
  assert.doesNotMatch(r.out, /\[no match/)
  s.done()
})

test('task: set enforces dependencies and the review step, and logs to STATE.md', () => {
  const s = sandbox()
  assert.match(s.node('scripts/task.mjs', ['set', 'T3', 'doing']).out, /waits on T2/)
  assert.equal(s.node('scripts/task.mjs', ['set', 'T2', 'doing']).code, 0)
  const skip = s.node('scripts/task.mjs', ['set', 'T2', 'done'])
  assert.equal(skip.code, 1)
  assert.match(skip.out, /needs reviewer/)
  assert.equal(s.node('scripts/task.mjs', ['set', 'T2', 'review']).code, 0)
  assert.equal(s.node('scripts/task.mjs', ['set', 'T2', 'done', 'hours', 'merged']).code, 0)
  assert.match(s.read('docs/STATE.md'), /T2 -> done: hours merged/)
  assert.equal(s.json('docs/graph/tasks.json').tasks.find((t) => t.id === 'T2').status, 'done')
  assert.match(s.node('scripts/task.mjs', ['card', 'T4d']).out, /human task/)
  s.done()
})

test('code-graph: enforces layers, banned packages, cycles and secrets', () => {
  const s = sandbox()
  s.write('src/domain/types.ts', 'export type X = 1\n')
  s.write('src/domain/hours.ts', "import type { X } from './types'\nexport const h = 1\n")
  s.write('src/components/Card.tsx', "import { h } from '../domain/hours'\nexport const C = h\n")
  s.write('src/pages/Home.tsx', "import { C } from '../components/Card'\nimport React from 'react'\nexport default C\n")
  let r = s.node('scripts/code-graph.mjs', ['--check'])
  assert.equal(r.code, 0, r.out)
  assert.match(s.node('scripts/code-graph.mjs', ['--why', 'src/domain/hours.ts']).out, /imported by:\s+src\/components\/Card\.tsx/)

  s.write('src/domain/bad.ts', "import { C } from '../components/Card'\nimport maplibre from 'maplibre-gl'\nexport const b = C\n")
  s.write('src/components/Card.tsx', "import { h } from '../domain/hours'\nimport P from '../pages/Home'\nexport const C = h\nconst k = 'SERVICE_ROLE'\n")
  r = s.node('scripts/code-graph.mjs', ['--check'])
  assert.equal(r.code, 1)
  assert.match(r.out, /src\/domain\/ may only import src\/domain\//)
  assert.match(r.out, /package "maplibre-gl"/)
  assert.match(r.out, /src\/components\/ may only import/)
  assert.match(r.out, /import cycle/)
  assert.match(r.out, /service-role secret/)
  s.done()
})

test('verify --fast is green on a fresh kit', () => {
  const s = sandbox()
  const r = s.node('scripts/verify.mjs', ['--fast'])
  assert.equal(r.code, 0, r.out)
  s.done()
})
