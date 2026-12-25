import test from 'node:test'
import assert from 'node:assert/strict'
import { cues, lines, cuts, fps, art, profile } from './src/timeline.js'
import { readFileSync } from 'node:fs'
test('timing and cues', () => {
  assert.equal(fps * cuts.at(-1), 2700)
  assert.deepEqual(cuts, [0, 8, 18, 32, 45])
  assert.equal(lines.length, 6)
  assert.equal(cues.length, 14)
  for (const [i, c] of cues.entries()) {
    assert.ok(
      c.start >= (cues[i - 1]?.end ?? 0) &&
        c.end <= 45 &&
        c.end - c.start > 0.7,
    )
    assert.ok(c.text.length * 49 + 310 < 1730)
  }
})
test('dialogue and profile match the script', () => {
  assert.equal(
    lines.map((l) => l.cues.map((c) => c[1]).join('')).join(''),
    '……你好，我是哭羅曉薇。如你所見，我是一名死神。我已經度過了兩千多年的時光，也見證了許多生命的開始與結束。不過，你不必害怕。我並沒有你想像中的那麼可怕。既然我們能夠在此相遇，或許也是一種緣分吧。那麼……請多指教。',
  )
  assert.deepEqual(Object.fromEntries(profile), {
    身分: '死神',
    年齡: '2420 歲',
    身高: '165 cm',
    生日: '2 月 7 日',
  })
  assert.deepEqual(
    readFileSync('Kuro.srt', 'utf8')
      .trim()
      .split(/\r?\n\r?\n/)
      .map((block) => block.split(/\r?\n/)[2]),
    cues.map((c) => c.text),
  )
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
import { paint } from './src/nocturne.js'
test('all frames use finite coordinates, balanced canvas state and valid artwork', () => {
  let depth = 0
  let portrait
  const words = new Set()
  const ctx = new Proxy(
    {
      fillText(value) {
        assert.match(this.font, /^(900 [0-9.]+px "Noto Sans TC"|36px serif)$/)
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
        if (img.width === 1024 && !img.getContext) portrait = img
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
        .map((k) => [k, { width: 1024, height: 1536 }]),
    )
    for (let i = 0; i < fps * cuts.at(-1); i++) {
      words.clear()
      portrait = null
      paint(ctx, i / fps, images)
      {
        assert.equal(portrait, images.kuro)
        assert.ok(!words.has('奈語宇俱樂部') && !words.has('奈'))
      }
      if (i === 315) {
        for (const ch of '哭羅曉薇') assert.ok(words.has(ch))
      }
      if (i === 14 * fps)
        for (const item of profile.flat()) assert.ok(words.has(item))
      for (const [sec, title] of [
        [20, '黑色羽翼'],
        [24, '哥德洋裝'],
        [29, '洋紅色眼睛'],
      ]) {
        if (i === sec * fps) for (const ch of title) assert.ok(words.has(ch))
      }
      const cue = cues.find(
        (q) => i === Math.round(((q.start + q.end) * fps) / 2),
      )
      if (cue) {
        assert.ok(words.has('哭羅曉薇'))
        assert.ok(words.has(cue.text))
      }
      assert.equal(depth, 0)
    }
  } finally {
    delete globalThis.Path2D
    delete globalThis.document
  }
})
