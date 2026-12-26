import { test } from 'node:test'
import assert from 'node:assert/strict'
import { frames, finale, cues, reels, source, names } from './edit.mjs'
test('All chapters run on the frame grid and use forward picture time', () => {
  assert.equal(frames, 14850)
  assert.equal(reels.length, 8)
  for (const r of reels) {
    assert.ok(Math.abs(Math.round(r.head * 60) - r.head * 60) < 0.0001)
    assert.ok(
      r.len + r.lead + r.rests.reduce((s, [at, d]) => s + d, 0) < r.duration,
    )
    if (r.head === finale) continue
    let last = -1
    for (let i = 0; i < Math.round(r.duration * 60); i++) {
      const t = source(r, i / 60)
      assert.ok(t > last && t < 44)
      last = t
    }
  }
})
test('One subtitle at a time, eight speakers, three chorus slates and a final hold', () => {
  for (const [i, q] of cues.entries()) {
    assert.ok(q.end - q.start > 0.8)
    assert.ok(q.start >= (cues[i - 1]?.end || 0))
    assert.doesNotMatch(q.text, /[，,、]$/)
    assert.ok(q.text.length * 44 + 320 < 1650)
  }
  assert.deepEqual(
    cues.filter((q) => q.start >= finale).map((q) => q.speaker),
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 8, 8],
  )
  assert.equal(names.length, 8)
  assert.ok(frames / 60 - cues.at(-1).end >= 4.4)
})
