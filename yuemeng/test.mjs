import test from 'node:test'
import assert from 'node:assert/strict'
import { cues, lines, cuts, fps, art, profile } from './src/timeline.js'
import { readFileSync } from 'node:fs'
test('timing and cues', () => {
  assert.equal(fps * cuts.at(-1), 2700)
  assert.deepEqual(cuts, [0, 8, 18, 32, 45])
  assert.equal(lines.length, 6)
  assert.equal(cues.length, 15)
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
    '大家好～我是月夢茫龍！我很喜歡童話故事、可愛的小兔子，還有夜空中閃閃發亮的星星。有時候，我會想像自己正在一個充滿夢想與奇蹟的世界裡冒險。說不定，在星空的另一端，還有好多我們不知道的故事呢！你願意和我一起尋找那些小小的幸福嗎？那麼，讓我們一起出發吧！',
  )
  assert.deepEqual(Object.fromEntries(profile), {
    年齡: '24 歲',
    代表色: '水藍色、白色',
    個性: '溫柔、夢幻、富有想像力',
  })
  assert.deepEqual(
    readFileSync('Yuemeng.srt', 'utf8')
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
import { paint } from './src/storybook.js'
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
        assert.equal(portrait, images.yuemeng)
        assert.ok(
          !words.has('奈語宇俱樂部') &&
            !words.has('奈') &&
            ![...words].join('').includes('狐'),
        )
      }
      if (i === 315) {
        for (const ch of '月夢茫龍') assert.ok(words.has(ch))
      }
      if (i === 14 * fps)
        for (const item of profile.flat()) assert.ok(words.has(item))
      for (const [sec, title] of [
        [23, '夢想與奇蹟'],
        [30, '星空的另一端'],
        [43, '一起出發吧'],
      ]) {
        if (i === sec * fps) for (const ch of title) assert.ok(words.has(ch))
      }
      const cue = cues.find(
        (q) => i === Math.round(((q.start + q.end) * fps) / 2),
      )
      if (cue) {
        assert.ok(words.has('月夢茫龍'))
        assert.ok(words.has(cue.text))
      }
      assert.equal(depth, 0)
    }
  } finally {
    delete globalThis.Path2D
    delete globalThis.document
  }
})
