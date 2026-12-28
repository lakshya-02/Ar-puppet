import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Timpani } from '../src/timpani.js'

test('the two mallets strike independently, rebound, and only rearm after lifting', () => {
  const drums = new Timpani()
  const hits = []
  const neutral = Array.from({ length: 5 }, () => ({ y: 0 }))
  const sample = (now, left, right) => {
    const fingers = neutral.map((point, i) => ({ y: i === 1 ? left : i === 2 ? right : point.y }))
    drums.read(fingers, neutral, now, (i, velocity) => hits.push([i, velocity]))
  }

  sample(0, 0, 0)
  sample(30, -0.3, -0.2)
  assert.equal(drums.lift(0, 30), 0)
  assert.ok(drums.lift(0, 70) > 0)
  sample(60, -0.3, -0.3)
  sample(90, -0.3, -0.3)
  assert.deepEqual(
    hits.map(([i]) => i),
    [0, 1],
  )
  assert.ok(hits[0][1] > hits[1][1])
  sample(120, 0, -0.3)
  sample(150, -0.3, -0.3)
  assert.deepEqual(
    hits.map(([i]) => i),
    [0, 1, 0],
  )
  sample(410, -0.3, -0.3)
  assert.equal(hits.length, 3)
})
