# task set test should use T2 and T3, not T1
Target file: kit-tests/scripts.test.mjs (test "task: set enforces dependencies and the review step, and logs to STATE.md", around line 86)
Why: The test walks T1 from todo to done. T1 is now done in the real plan, so the sandbox copy starts at done, `set T1 doing` fails, and the test fails. Found after closing T1 (the earlier proposal fixed the two ready-list tests; this one is separate). The test passed while T1 was in review.
Exact change: replace the body of that test (lines 87 to 97) with:

```js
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
```

What would break if we don't: `npm run test:kit` and `npm run verify` stay red after T1 is done, blocking T2 and later tasks.
Proposed by: orchestrator, task T1
