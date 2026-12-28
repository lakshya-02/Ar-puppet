import test from 'node:test'
import assert from 'node:assert/strict'
import { TimpaniTake } from '../src/replay.js'

const motion = () => Array.from({ length: 5 }, () => ({ x: 0, y: 0 }))

test('a take owns snapshots and each replay dispatches simultaneous and skipped hits once', () => {
  const take = new TimpaniTake()
  const pose = motion()
  take.capture(0, pose, [1, 1], 0)
  pose[0].y = 0.3
  take.capture(5, pose, [0, 0], 0.2)
  take.strike(5, 0, 0.7)
  take.strike(5, 1, 0.9)
  take.strike(45, 0, 0.5)
  for (let pass = 0; pass < 2; pass++) {
    const play = take.player()
    const hits = []
    const hit = (i, v) => hits.push([i, v])
    assert.equal(play(0, hit).motion[0].y, 0)
    assert.deepEqual(play(5, hit).lifts, [0, 0])
    assert.equal(play(80, hit).cameraX, 0.2)
    play(80, hit)
    assert.deepEqual(hits, [
      [0, 0.7],
      [1, 0.9],
      [0, 0.5],
    ])
    assert.throws(() => play(0, hit), /time/)
  }
})
test('encoder compensation advances sound once without advancing the pose', () => {
  const take = new TimpaniTake()
  take.capture(0, motion(), [1, 1], 0)
  take.capture(100, motion(), [0, 1], 0)
  take.strike(100, 0, 1)
  const play = take.player(50)
  const hits = []
  const hit = (index) => hits.push(index)
  play(49, hit)
  assert.deepEqual(hits, [])
  assert.equal(play(50, hit).lifts[0], 1)
  assert.deepEqual(hits, [0])
  assert.equal(play(100, hit).lifts[0], 0)
  assert.deepEqual(hits, [0])
  assert.throws(() => take.player(-1), /lead/)
})
test('invalid and oversized replay data is rejected', () => {
  const take = new TimpaniTake()
  assert.throws(() => take.player(), /Empty/)
  assert.throws(() => take.capture(15001, motion(), [1, 1], 0))
  assert.throws(() => take.capture(0, motion(), [NaN, 1], 0))
  assert.throws(() => take.strike(0, 2, 1))
  for (let i = 0; i < 600; i++) take.strike(i, 0, 1)
  assert.throws(() => take.strike(600, 0, 1), /limit/)
  for (let i = 0; i < 2400; i++) take.capture(i, motion(), [i % 2, 1], 0)
  assert.throws(() => take.capture(2400, motion(), [0, 1], 0), /limit/)
})
