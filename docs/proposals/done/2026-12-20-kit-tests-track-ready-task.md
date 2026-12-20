# Kit tests should check the ready list, not a fixed task id
Target file: kit-tests/scripts.test.mjs and kit-tests/hooks.test.mjs
Why: Both tests hardcode T1 as the only ready task. T1 is now in review (and will be done soon), so `graph --ready` prints nothing and `session-context` prints the next ready task, which changes as the plan moves. The tests fail on a correct plan, which blocks `npm run verify` for every later task.
Exact change:

1. kit-tests/scripts.test.mjs, replace the first test with:

```js
test('graph: kit plan is valid and --ready only lists tasks whose deps are done', () => {
  const s = sandbox()
  assert.equal(s.node('scripts/graph.mjs').code, 0)
  const r = s.node('scripts/graph.mjs', ['--ready'])
  const tasks = s.json('docs/graph/tasks.json').tasks
  const done = new Set(tasks.filter((t) => t.status === 'done').map((t) => t.id))
  const ids = r.out.trim().split('\n').filter(Boolean).map((l) => l.split('\t')[0])
  for (const id of ids) {
    const t = tasks.find((x) => x.id === id)
    assert.equal(t.status, 'todo', id)
    assert.ok((t.deps ?? []).every((d) => done.has(d)), `${id} has an unfinished dep`)
  }
  s.done()
})
```

2. kit-tests/hooks.test.mjs, in the session-context test, replace the line
`assert.match(r.out, /T1\timplementer/)`
with:

```js
  const first = s.node('scripts/graph.mjs', ['--ready']).out.trim().split('\n')[0]
  if (first) assert.ok(r.out.includes(first.split('\t')[0]), 'session-context names the first ready task')
```

What would break if we don't: `npm run verify` stays red on a correct plan, so every later task (T1f, T2, ...) is blocked, or people are tempted to delete the tests.
Proposed by: orchestrator, task T1
