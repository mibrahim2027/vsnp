// Golden cases must agree with an independent reference implementation.
// If this fails after you edit evals/golden/*, the oracle is wrong, not the app.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { parseCoords, distanceKm, parseHours, openStatus, search } from './reference.mjs'

const load = (f) => JSON.parse(readFileSync(new URL(`../evals/golden/${f}`, import.meta.url)))

test('hours.parse cases', () => {
  for (const c of load('hours.cases.json').parse) {
    const got = parseHours(c.raw)
    if (c.null) { assert.equal(got, null, c.raw); continue }
    assert.deepEqual(got.map((i) => i.day), c.days, c.raw)
    for (const i of got) assert.deepEqual([i.open, i.close], [c.open, c.close], c.raw)
  }
})

test('hours.status cases', () => {
  for (const c of load('hours.cases.json').status) assert.equal(openStatus(parseHours(c.raw), new Date(c.at)), c.expect, `${c.raw} @ ${c.at}`)
})

test('coords cases', () => {
  const g = load('coords.cases.json')
  for (const c of g.parse) assert.deepEqual(parseCoords(c.raw), c.expect, c.raw)
  for (const c of g.distance) {
    const digits = c.digits ?? 1
    assert.equal(Number(distanceKm(c.a, c.b).toFixed(digits)), Number(c.km.toFixed(digits)), JSON.stringify(c))
  }
})

test('search cases', () => {
  const g = load('search.cases.json')
  for (const c of g.cases) {
    const got = search(g.listings, c.query)
    assert.deepEqual(got, { hits: c.hits, fallback: c.fallback }, c.name)
  }
})
