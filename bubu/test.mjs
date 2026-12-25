import test from 'node:test'
import assert from 'node:assert/strict'
import { cues, lines, cuts, fps, art } from './src/timeline.js'
import { readFileSync } from 'node:fs'
test('timing and cues', () => {
  assert.equal(fps * cuts.at(-1), 2700)
  assert.deepEqual(cuts, [0, 4, 12, 23, 35, 45])
  assert.equal(lines.length, 4)
  assert.equal(cues.length, 13)
  for (const [i, c] of cues.entries()) {
    assert.ok(
      c.start >= (cues[i - 1]?.end ?? 0) &&
        c.end <= 45 &&
        c.end - c.start > 0.7,
    )
    assert.ok(c.text.length * 49 + 310 < 1730)
  }
})
test('art and soundtrack', () => {
  for (const file of Object.values(art).filter(Boolean))
    assert.ok(readFileSync('public/' + file).length > 1000)
  for (const track of ['music', 'fx']) {
    const buf = readFileSync('public/' + track + '.wav')
    assert.equal(buf.length, 44 + 48000 * 4 * 45)
    assert.ok(buf.subarray(44).some((x) => x))
  }
})
import { paint } from './src/pop.js'
test('all frames use finite coordinates, balanced canvas state and valid artwork', () => {
  let depth = 0
  let portrait
  const words = new Set()
  const ctx = new Proxy(
    {
      fillText(value) {
        assert.match(
          this.font,
          /^(900|400|700) [0-9.]+px ("Noto Sans TC"|Fredoka)$/,
        )
        words.add(value)
      },
      save() {
        depth++
      },
      restore() {
        assert.ok(--depth >= 0)
      },
      drawImage(img, ...args) {
        assert.ok(img)
        portrait = img
        assert.ok(args.every(Number.isFinite))
      },
      createLinearGradient() {
        return { addColorStop() {} }
      },
      createRadialGradient() {
        return { addColorStop() {} }
      },
    },
    {
      get(obj, prop) {
        return (
          obj[prop] ??
          ((...args) => {
            for (const a of args)
              if (typeof a === 'number' && !Number.isFinite(a))
                assert.fail(String(prop))
          })
        )
      },
    },
  )
  globalThis.document = { createElement: () => ({ getContext: () => ctx }) }
  globalThis.Path2D = class {
    moveTo(x, y) {
      assert.ok(Number.isFinite(x) && Number.isFinite(y))
    }
    lineTo(x, y) {
      this.moveTo(x, y)
    }
    closePath() {}
    constructor(d) {
      if (/NaN|Infinity/.test(d)) assert.fail(d)
    }
  }
  try {
    const images = Object.fromEntries(
      Object.keys(art)
        .filter((k) => art[k])
        .map((k) => [k, { width: 1086, height: 1448 }]),
    )
    for (let i = 0; i < fps * cuts.at(-1); i++) {
      words.clear()
      portrait = null
      paint(ctx, i / fps, images)
      if (i < cuts[1] * fps) {
        assert.equal(portrait, images.bubu)
        assert.doesNotMatch([...words].join(''), /[奈語宇俱樂部]/)
      }
      if (i === 120) {
        for (const ch of '元氣滿分') assert.ok(words.has(ch))
      }
      const cue = cues.find(
        (q) => i === Math.round(((q.start + q.end) * fps) / 2),
      )
      if (cue) {
        assert.ok(words.has('梨茉查布布'))
        assert.ok(words.has(cue.text))
      }
      assert.equal(depth, 0)
    }
  } finally {
    delete globalThis.Path2D
    delete globalThis.document
  }
})
