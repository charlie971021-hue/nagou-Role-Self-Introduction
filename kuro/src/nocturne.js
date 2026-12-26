import { cuts, cues, profile } from './timeline.js'
const { PI, sin, cos, abs } = Math,
  tau = PI * 2,
  W = 1920,
  H = 1080
const clamp = (x) => Math.min(1, Math.max(0, x))
const progress = (s, start = 0, d = 1) => clamp((s - start) / d)
const glide = (s, start = 0, d = 1) =>
  0.5 - 0.5 * cos(PI * progress(s, start, d))
const open = (s, start = 0, d = 1) => 1 - (1 - progress(s, start, d)) ** 3
const fract = (n) => n - Math.floor(n)
const random = (i) => fract(49384.216 * sin(871.234 * i))
let c, t, im
function place(x, y, angle, k, paint, opacity = 1) {
  if (k <= 0 || opacity <= 0) return
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(k, k)
  c.globalAlpha *= clamp(opacity)
  paint()
  c.restore()
}
function colors(g, stops) {
  stops.forEach((v, i) => g.addColorStop(i / (stops.length - 1), v))
  return g
}
const grad = (x, y, X, Y, ...cols) =>
  colors(c.createLinearGradient(x, y, X, Y), cols)
function glow(x, y, r, col) {
  const g = colors(c.createRadialGradient(x, y, 0, x, y, r), [
    col,
    col.slice(0, 7) + '00',
  ])
  rect(x - r, y - r, 2 * r, 2 * r, g)
}
function rect(x, y, w, h, col) {
  c.fillStyle = col
  c.fillRect(x, y, w, h)
}
function mark(d, fill, stroke, width = 1) {
  const p = typeof d === 'string' ? new Path2D(d) : d
  if (fill) {
    c.fillStyle = fill
    c.fill(p)
  }
  if (stroke) {
    c.strokeStyle = stroke
    c.lineWidth = width
    c.stroke(p)
  }
}
function line(x, y, X, Y, color, w = 2) {
  c.beginPath()
  c.moveTo(x, y)
  c.lineTo(X, Y)
  c.strokeStyle = color
  c.lineWidth = w
  c.stroke()
}
function ring(x, y, r, color, width = 1, start = 0, len = tau) {
  c.beginPath()
  c.arc(x, y, r, start, start + len)
  c.strokeStyle = color
  c.lineWidth = width
  c.stroke()
}
function dot(x, y, r, col) {
  c.beginPath()
  c.arc(x, y, r, 0, tau)
  c.fillStyle = col
  c.fill()
}
function diamond(x, y, r, col, border) {
  place(x, y, 0, r / 10, () =>
    mark('M0 -15L10 0L0 15L-10 0Z', col, border, 1.5),
  )
}
function sparkle(x, y, r, col = pearl, a = 0) {
  place(x, y, a, r / 24, () =>
    mark('M0 -40 Q3 -4 25 0 Q3 4 0 40 Q-3 4 -25 0 Q-3 -4 0 -40Z', col),
  )
}
function box(x, y, w, h, r, fill, border, width) {
  c.beginPath()
  c.roundRect(x, y, w, h, r)
  if (border) {
    c.strokeStyle = border
    c.lineWidth = width
    c.stroke()
  }
  c.fillStyle = fill
  c.fill()
}
function text(str, x, y, size, col = white, edge, width) {
  c.font = '900 ' + size + 'px "Noto Sans TC"'
  c.textBaseline = 'middle'
  c.textAlign = 'center'
  if (edge) {
    c.lineWidth = width
    c.strokeStyle = edge
    c.strokeText(str, x, y)
  }
  c.fillStyle = col
  c.fillText(str, x, y)
}
function caption() {
  const cue = cues.find((a) => t >= a.start && t < a.end)
  if (!cue) return
  const k = 1 - (1 - progress(t, cue.start, 0.16)) ** 4
  const w = cue.text.length * 49 + 310
  place(
    960,
    971 + 24 * (1 - k),
    0,
    1,
    () => {
      box(-w / 2, -49, w, 105, 54, '#47267870')
      box(-w / 2, -51, w, 98, 49, '#fffffffa', violet, 6)
      box(-w / 2 + 11, -40, 224, 76, 38, violet)
      text('哭羅曉薇', -w / 2 + 123, -4, 36)
      text(cue.text, 122, -5, 48, night)
    },
    Math.min(k, (cue.end - t) * 16),
  )
}
const ink = '#100b20',
  night = '#321c45',
  violet = '#82275f',
  white = '#fff8ff',
  pearl = '#ffe8fc',
  gold = '#efca96',
  pink = '#ff65af'
const stills = new Map()
// Expensive glasswork and vapor are painted once per Remotion tab.
function cache(id, w, h, draw) {
  if (!stills.has(id)) {
    const el = document.createElement('canvas')
    el.width = w
    el.height = h
    const parent = c
    c = el.getContext('2d')
    draw()
    c = parent
    stills.set(id, el)
  }
  return stills.get(id)
}
function veil(a, draw) {
  place(0, 0, 0, 1, draw, a)
}
function glass() {
  return cache('tracery', 2600, 1400, () => {
    rect(0, 0, 2600, 1400, grad(0, 0, 0, 1400, '#080817', '#301740', '#12091d'))
    for (let j = -3; j <= 3; j++)
      place(1300 + j * 386, 0, 0, 1, () => {
        const arch = 'M-170 1350V435 Q-166 251 0 99 Q166 251 170 435 V1350Z'
        mark(
          arch,
          grad(0, 66, 0, 1280, '#220e3e', '#73377d', '#421c69', '#11081e'),
          '#906691',
          7,
        )
        c.save()
        c.clip(new Path2D(arch))
        glow(0, 560, 387, '#ff74cc99')
        for (let n = -10; n < 20; n++) {
          for (const dir of [-1, 1])
            line(-180, n * 111, 180, n * 111 + dir * 470, '#1a0d30a9', 4)
          diamond(0, n * 111 + 13, 12, '#ffb7d982')
        }
        for (let n = -1; n <= 1; n++) {
          place(n * 109, 0, 0, 1, () => {
            mark(
              'M-55 1400V559Q-55 502 0 442Q55 502 55 559V1400',
              null,
              '#1f102e',
              11,
            )
            mark(
              'M-47 1400V561Q-47 504 0 458Q47 504 47 561V1400',
              null,
              '#e8b0ca80',
              2,
            )
          })
        }
        place(0, 327, 0, 1, () => {
          ring(0, 0, 109, ink, 10)
          for (let i = 0; i < 8; i++) {
            c.rotate(PI / 4)
            mark('M0 0Q-59 -58 0 -107Q59 -58 0 0', '#32125c88', ink, 6)
          }
          ring(0, 0, 36, ink, 6)
          sparkle(0, 0, 20, gold)
        })
        c.restore()
        for (const d of [-1, 1]) {
          rect(
            180 * d - 14,
            0,
            28,
            1400,
            grad(
              180 * d - 14,
              0,
              180 * d + 14,
              0,
              '#080717',
              '#443150',
              '#130920',
            ),
          )
          for (let i of [398, 417, 990, 1010])
            box(180 * d - 21, i, 42, 13, 3, '#281131', '#ae758e', 2)
        }
        mark('M-190 435 Q-183 232 0 66 Q183 232 190 435', null, '#b5889955', 5)
      })
  })
}
function mist() {
  return cache('mist', 600, 320, () => {
    // Smooth value noise with a warped coordinate field.
    const h = (i, j) => random(i + j * 721)
    const fade = (x) => x * x * (3 - 2 * x)
    const mix = (a, b, p) => a + p * (b - a)
    function noise(x, y) {
      const i = Math.floor(x),
        j = Math.floor(y),
        u = fade(x - i),
        v = fade(y - j)
      return mix(
        mix(h(i, j), h(i + 1, j), u),
        mix(h(i, j + 1), h(i + 1, j + 1), u),
        v,
      )
    }
    if (!c.createImageData) return
    const pixels = c.createImageData(600, 320)
    if (!pixels) return
    for (let i = 0; i < 600 * 320; i++) {
      const x = i % 600,
        y = Math.floor(i / 600),
        a = x / 105,
        b = y / 62
      let u = a + noise(a, b) * 2,
        v = b + noise(b, a + 7) * 1.3,
        f = 0
      for (let j = 0; j < 6; j++) {
        f += noise(u, v) * 0.51 ** (j + 1)
        u = u * 2.05 + 47
        v *= 2
      }
      pixels.data.set(
        [
          170,
          96,
          235,
          clamp((f - 0.33) * 1.64) * 255 * Math.sin((PI * y) / 320) ** 2,
        ],
        i * 4,
      )
    }
    c.putImageData(pixels, 0, 0)
  })
}
function vapor(x, y, k, a) {
  veil(a, () => c.drawImage(mist(), x, y, 2600 * k, 1050 * k))
}
function cathedral(x, zoom = 1) {
  rect(0, 0, W, H, '#130e24')
  place(
    960 + 0.16 * (x - 960) + 48 * sin(t * 0.22),
    508 + 29 * cos(t * 0.19),
    0,
    zoom,
    () => c.drawImage(glass(), -1300, -700),
    0.83,
  )
  rect(0, 0, W, H, grad(0, 0, 0, H, '#070516aa', '#180b2730', '#0e061cea'))
  glow(x, 389, 795, '#b75ffabc')
  vapor(-346 + 245 * sin(0.14 * t), 223 + 65 * cos(0.22 * t), 1, 0.55)
  for (let i = 0; i < 6; i++) {
    const X = 166 + 347 * i + 80 * sin(0.22 * t + i)
    mark(
      'M' + X + ' 0 l-410 900 h220 l246 -900Z',
      grad(0, 0, 0, 900, '#ffd6fb20', '#e771ff00'),
    )
  }
}
function dial(x, y, r, alpha = 1, angle = t * 0.04) {
  const tracery = cache('dial', 1200, 1200, () => {
    c.translate(600, 600)
    for (const R of [452, 474, 505, 568, 574])
      ring(0, 0, R, gold, R === 505 ? 5 : 1.5)
    for (let i = 0; i < 120; i++) {
      c.rotate(tau / 120)
      const major = i % 10 === 0
      line(
        0,
        -503,
        0,
        major ? -576 : -516,
        major ? white : gold,
        major ? 3 : 1.8,
      )
      if (major) {
        diamond(0, -575, 10, pink, gold)
        mark(
          'M0 -455 Q-66 -414 -110 -347 Q-64 -366 0 -277 Q64 -366 110 -347 Q66 -414 0 -455Z',
          '#8c43962a',
          '#fdb5dc',
          2,
        )
        mark('M0 -433 Q-61 -346 0 -298 Q61 -346 0 -433Z', null, gold, 2)
        sparkle(0, -382, 21, pearl)
        c.save()
        c.rotate(PI / 12)
        ring(0, -443, 28, gold, 2)
        diamond(0, -443, 10, gold)
        c.textAlign = 'center'
        c.textBaseline = 'middle'
        c.font = '36px serif'
        c.fillStyle = pearl
        c.fillText(
          [
            'XII',
            'I',
            'II',
            'III',
            'IV',
            'V',
            'VI',
            'VII',
            'VIII',
            'IX',
            'X',
            'XI',
          ][i / 10],
          0,
          -542,
        )
        c.restore()
      }
    }
  })
  place(x, y, angle, r / 575, () => c.drawImage(tracery, -600, -600), alpha)
}
function flare(x, y, r) {
  glow(x, y, r, '#ff197bc2')
  rect(
    x - r * 1.9,
    y - 1,
    r * 3.8,
    2,
    grad(x - r * 1.9, y, x + r * 1.9, y, '#eb117400', '#fff1fa', '#eb117400'),
  )
  sparkle(x, y, r * 0.12, white)
}
function jewel(x, y, k = 1) {
  place(x, y, 0, k, () => {
    diamond(0, 0, 15, '#36112f', gold)
    diamond(0, 0, 9, pink)
    sparkle(0, -3, 5, white)
  })
}
function festoon(x, y, w, k = 1) {
  place(x, y, 0, k, () => {
    for (const d of [-1, 1]) {
      c.save()
      c.scale(d, 1)
      line(0, 0, w, 0, grad(0, 0, w, 0, gold, '#f8cca560'), 2)
      mark(
        'M14 0 Q50 -45 96 0 Q49 -24 46 6 Q49 20 62 9 M15 0Q50 30 109 0',
        null,
        gold,
        1.8,
      )
      diamond(w, 0, 5, gold)
      c.restore()
    }
    jewel(0, 0)
  })
}
function frame() {
  for (const a of [0, 1, 2, 3]) {
    c.save()
    c.translate(a % 2 ? W : 0, a > 1 ? H : 0)
    c.scale(a % 2 ? -1 : 1, a > 1 ? -1 : 1)
    mark(
      'M34 410V98L98 34H580M53 330V40H240M22 163L65 122V66H122L163 22',
      null,
      '#ecc99aa1',
      1.6,
    )
    mark(
      'M36 36Q40 104 115 115Q104 40 36 36M42 72Q92 185 193 48M72 42Q185 92 48 193',
      null,
      '#f5c99a92',
      1.6,
    )
    sparkle(71, 71, 15, gold, 0.78)
    diamond(36, 36, 8, gold)
    c.restore()
  }
}
function feather(x, y, k, a, opacity) {
  place(
    x,
    y,
    a,
    k,
    () => {
      mark(
        'M-70 39 Q-34 -28 86 -38 Q62 -19 52 -4L32 -4 L45 1 Q26 18 9 22L-2 16L3 26Q-22 39 -40 39L-46 34L-44 40Z',
        grad(0, -39, 0, 42, '#513154', '#12091f', '#070410'),
        '#9b608d',
        0.85,
      )
      mark('M-90 48Q-29 29 16 -7Q51 -26 81 -36', null, '#ba79a999', 1.7)
      for (let i = 0; i < 9; i++)
        line(-47 + i * 10, 27 - i * 6, -20 + i * 10, 32 - i * 5, '#80467166', 1)
    },
    opacity,
  )
}
function drift(front) {
  const n = front ? 9 : 21
  for (let i = 0; i < n; i++) {
    const z = i + (front ? 69 : 0),
      q = fract(random(z + 5) + t * (0.045 + 0.067 * random(z + 46)))
    const x = front
      ? (i % 2 ? W : 0) +
        (i % 2 ? -1 : 1) * (55 + 64 * random(z) + 86 * sin(z + t * 0.86))
      : random(z + 12) * W + 149 * cos(t * 0.55 + i)
    feather(
      x,
      q * 1470 - 180,
      (front ? 0.83 : 0.21) + random(z) * 0.46,
      1.9 * sin(z * 19 + t * 0.71) + 0.7 * t,
      front ? 0.89 : 0.61,
    )
  }
}
function sparks() {
  for (let i = 0; i < 122; i++) {
    let k = 0.5 + 0.5 * sin(t * 2.4 + i * 7)
    const x = random(i + 78) * W + 29 * sin(t * 0.5 + i),
      y = H * fract(random(i + 65) - t * (0.018 + 0.036 * random(i)))
    if (i % 13 === 0) sparkle(x, y, 11 * k, gold, t * 0.6)
    else dot(x, y, (1 + random(i) * 2.6) * k, i % 2 ? pink : '#ffe6bacc')
  }
}
// A magenta matte follows the artwork's alpha. Camera coordinates refer to
// pixels of the 1024 x 1536 source, so every shot uses a uniform scale.
function character(x, y, scale, px = 512, py = 0, rim = 0.55) {
  const light = cache('matte', 1024, 1536, () => {
    c.drawImage(im.kuro, 0, 0)
    c.globalCompositeOperation = 'source-in'
    rect(0, 0, 1024, 1536, '#ff399a')
  })
  place(x, y, 0, scale, () => {
    const d = 2.3 / scale
    veil(rim, () => {
      c.drawImage(light, -px - d, -py - d)
      c.drawImage(light, -px + d, -py)
    })
    c.drawImage(im.kuro, -px, -py)
  })
}
function script(str, x, y, size, s, spacing = 1.18) {
  for (let i = 0; i < str.length; i++) {
    const k = open(s, 0.17 * i, 0.96)
    const dx = (i - (str.length - 1) / 2) * size * (spacing + 0.26 * (1 - k))
    place(
      x + dx,
      y + 34 * (1 - k),
      0,
      1,
      () => {
        text(str[i], 0, 5, size, '#28082e', '#260b36', size * 0.046)
        text(
          str[i],
          0,
          0,
          size,
          grad(
            0,
            -size * 0.48,
            0,
            size * 0.54,
            white,
            '#fff0ef',
            '#f0a5d6',
            '#b164bd',
          ),
          '#ffddf5',
          1.4,
        )
      },
      k,
    )
  }
}
function shade(right = true) {
  const g = grad(
    right ? 620 : 1300,
    0,
    right ? 1830 : 90,
    0,
    '#0c051800',
    '#10051ad9',
    '#130a20fc',
  )
  rect(0, 0, W, H, g)
}
function arrival(s) {
  const q = glide(s, 0.5, 3.1),
    zoom = glide(s, 3, 5)
  const x = 966 - 409 * q + 33 * zoom
  cathedral(x, 1.11 - 0.1 * q)
  dial(x, 380, 654 - 180 * q + 35 * zoom, 0.77)
  drift(false)
  glow(x, 402, 505, '#fd96cfb7')
  const k = 2.75 - 1.32 * q + 0.17 * zoom
  const y = 408 - 43 * q - 15 * sin(s)
  character(x, y, k, 512, 186, 0.63 + 0.3 * sin(t * 2))
  // Travelling light reveals the standing portrait from the eyes outwards.
  if (s < 2.45) {
    const p = progress(s, 0, 2.45)
    const r = 120 + 1300 * p
    const mask = c.createRadialGradient(x, y, 0, x, y, r)
    mask.addColorStop(0, '#370c3300')
    mask.addColorStop(0.74, '#20031836')
    mask.addColorStop(0.86, '#ff339155')
    mask.addColorStop(1, '#0e061ce8')
    veil(1 - glide(s, 1.48, 0.96), () => rect(0, 0, W, H, mask))
    flare(x + r * 0.83, y, 131 * (1 - p))
  }
  veil(q, () => shade())
  const m = 1420 - 19 * zoom
  veil(glide(s, 2.2, 1.1), () => {
    dial(m, 476, 380, 0.25, -t * 0.09)
    glow(m, 440, 400, '#ba308852')
    place(m, 277, 0, 1, () => {
      mark('M26 -46A55 55 0 1 0 49 20A49 49 0 0 1 26 -46', gold)
      sparkle(18, -12, 22, white, t * 0.5)
    })
    festoon(m, 359, 330, open(s, 2.16, 1.51))
    festoon(m, 644, 330, open(s, 2.44, 1.6))
  })
  script('哭羅曉薇', m, 489, 160, s - 2.65, 1.14)
  script('死神', m, 730, 53, s - 3.81, 1.91)
  if (s > 2.7 && s < 5.6)
    flare(
      m - 379 + 760 * progress(s, 2.7, 2.9),
      645,
      99 * sin(PI * progress(s, 2.7, 2.9)),
    )
}
function ledger(s) {
  const z = glide(s, 0.1, 5.8),
    spin = glide(s, 3.1, 5.9)
  const x = 1360 - 64 * z
  cathedral(x, 1 + 0.07 * z)
  dial(x, 503, 612 - 92 * z, 0.95, t * 0.07 + spin * 1.36)
  drift(false)
  glow(x, 497, 570, '#ffb5de99')
  character(x, 28 + 19 * z, 1.69 - 0.57 * z + 0.05 * glide(s, 6, 4))
  shade(false)
  const u = 463
  place(
    u,
    453,
    0,
    0.94 + 0.06 * open(s, 0, 1.4),
    () => {
      mark(
        'M-340 374V-210Q-340 -311 -175 -311Q-72 -311 0 -378Q72 -311 175 -311Q340 -311 340 -210V374Q0 449 -340 374Z',
        grad(0, -370, 0, 390, '#1c0d2ebf', '#321338e5', '#0e071ccd'),
        '#d19c98',
        2,
      )
      for (const dir of [-1, 1]) {
        const X = dir * 320
        line(X, -180, X, 345, '#c7949f88', 1.8)
        diamond(X, -194, 9, gold)
        sparkle(X, 344, 10, gold)
      }
      jewel(0, -335)
      script('哭羅曉薇', 0, -223, 81, s - 0.08)
      festoon(0, -126, 276, open(s, 0.17, 1))
      for (const [i, [key, value]] of profile.entries()) {
        const k = open(s, 0.67 + i * 0.62, 1.02),
          y = -47 + i * 110
        place(
          -43 * (1 - k),
          y,
          0,
          1,
          () => {
            text(key, -172, 0, 41, '#f9c78f')
            diamond(-56, 3, 5, pink)
            text(value, 102, 0, 55, white)
            if (i < 3)
              line(
                -264,
                59,
                264,
                59,
                grad(-264, 0, 264, 0, '#ba7ab100', '#bf8aaf', '#ba7ab100'),
                1.5,
              )
          },
          k,
        )
      }
    },
    open(s, 0, 0.55),
  )
  if (s > 3 && s < 6.4)
    flare(
      299 + 470 * progress(s, 3, 3.4),
      579,
      87 * sin(PI * progress(s, 3, 3.4)),
    )
}
function vignette() {
  const g = c.createRadialGradient(960, 486, 302, 960, 486, 1118)
  g.addColorStop(0, '#05011000')
  g.addColorStop(0.68, '#09021919')
  g.addColorStop(1, '#040111cc')
  rect(0, 0, W, H, g)
}
// Three moving detail plates, with a gold-edged oblique aperture.
function details(s) {
  const index = s < 4 ? 0 : s < 8 ? 1 : 2
  const d = s - [0, 4, 8][index],
    q = glide(d, 0, [4, 4, 6][index])
  const reverse = index === 1
  const anchor = reverse ? 410 : 1510
  cathedral(anchor, 1.12)
  dial(anchor, 479, 468, 0.47, -t * 0.057)
  drift(false)
  const tx = reverse ? 1440 : 480
  glow(tx, 380, 716, '#ff85c2b8')
  const b = reverse ? 770 : 1150
  place(b, 0, 0, 1, () => {
    if (reverse) c.scale(-1, 1)
    const offset = 118 * (1 - open(d, 0, 1.2)) - 73 * q
    c.translate(offset, 0)
    const aperture = new Path2D('M-1800 0H120L-108 1080H-1800Z')
    c.save()
    c.clip(aperture)
    if (reverse) c.scale(-1, 1)
    const pos = tx - b + (reverse ? 1 : -1) * offset
    if (index === 0)
      character(pos, 490, 2.47 - 0.45 * q, 190 + 35 * q, 513 - 132 * q)
    if (index === 1) character(pos, 487, 2.23 - 0.45 * q, 546, 562 - 169 * q)
    if (index === 2)
      character(pos, 397, 3.18 - 0.98 * q, 480 + 29 * q, 188 - 9 * q)
    c.restore()
    mark('M120 0L-108 1080L-82 1080L146 0Z', '#130a21', gold, 2)
    line(167, 0, -61, 1080, '#f8c997bb', 2)
    jewel(118 - 196 * q, 75 + 926 * q)
  })
  glow(anchor, 484, 394, '#190421ea')
  const heading = ['黑色羽翼', '哥德洋裝', '洋紅色眼睛'][index]
  festoon(anchor, 360, 226, open(d, 0, 1.32))
  festoon(anchor, 618, 226, open(d, 0.21, 1.32))
  script(heading, anchor, 479, index === 2 ? 92 : 108, d - 0.3, 1.13)
  feather(anchor, 231 + 18 * sin(t * 2), 1.09, -0.13 + 0.21 * cos(t))
  if (index === 2)
    flare(
      480 + (68 - 29 * q) * (3.18 - 0.98 * q),
      397 + (-9 + 9 * q) * (3.18 - 0.98 * q),
      43 * sin(PI * progress(d, 0.71, 1.82)),
    )
}
function encounter(s) {
  const q = glide(s, 0, 7.9),
    close = glide(s, 6.82, 2.35)
  const x = 960 + 12 * sin(s)
  cathedral(x, 1.15 - 0.15 * q + 0.12 * close)
  dial(x, 463 - 89 * close, 401 + 94 * q + 206 * close, 0.8, -t * 0.074)
  for (const side of [-1, 1]) {
    const u = 960 + side * (544 + 95 * q + 120 * close)
    line(u, 0, u, 345 + 40 * sin(s + side), gold, 1.4)
    jewel(u, 345 + 40 * sin(s + side))
    for (let j = 0; j < 3; j++)
      diamond(u, 401 + j * 28 + 40 * sin(s + side), 7 - j * 2, pearl)
  }
  drift(false)
  glow(960, 452, 662, '#ffa9ded4')
  glow(960, 805, 512, '#9c72ff9a')
  const k = 0.537 + 0.029 * q + 1.42 * close
  const y = 57 - 21 * q + 7 * sin(s * 1.6)
  place(
    x,
    907,
    0,
    1,
    () => {
      c.scale(1, 0.094)
      glow(0, 0, 453, '#e55cff92')
      for (let i = 0; i < 4; i++)
        ring(0, 0, 232 + i * 58 + 19 * sin(t + i), '#fbd4ff9a', 5)
    },
    1 - close,
  )
  character(x, y + 186 * k - 23 * close, k, 512, 186, 0.39)
  for (const side of [-1, 1]) {
    const u = 960 + side * (574 + 27 * q)
    veil(glide(s, 0.4, 1.8) * (1 - glide(s, 5.48, 1.25)), () => {
      const str = side < 0 ? '哭羅' : '曉薇'
      for (let j = 0; j < 2; j++)
        script(
          str[j],
          u,
          460 + j * 153,
          112,
          s - 0.68 - j * 0.2 - (side > 0 ? 0.48 : 0),
        )
      festoon(u, 740, 125, 0.76)
    })
  }
}
function transition(d) {
  if (abs(d) > 0.78) return
  const p = glide(d, -0.78, 1.56),
    e = 1 - glide(abs(d), 0.015, 0.54)
  veil(e, () =>
    rect(0, 0, W, H, grad(0, 0, W, H, '#0a0514', '#270e36', '#0a0514')),
  )
  for (let i = 0; i < 10; i++) {
    const x = -1400 + 4900 * p + 260 * cos(i * 11),
      y = i * 147 - 124 + 175 * sin(p * PI + i)
    feather(x, y, 5.6 + (i % 4), 0.19 + sin(i) * 0.28 + 0.84 * p)
  }
  veil(e, () => {
    glow(W * p, 490, 950, '#b42798a9')
    flare(W * p, 484, 403)
  })
}
export function paint(ctx, time, images, subtitles = true) {
  c = ctx
  t = time
  im = images
  c.lineCap = 'round'
  c.lineJoin = 'round'
  c.imageSmoothingQuality = 'high'
  const i = cuts.findLastIndex((a) => a <= t)
  ;[arrival, ledger, details, encounter][i](t - cuts[i])
  vapor(-451 + 182 * cos(0.38 * t), 548 + 79 * sin(t * 0.41), 1.16, 0.37)
  vignette()
  sparks()
  drift(true)
  frame()
  for (const at of [cuts[1], cuts[2], cuts[2] + 4, cuts[2] + 8, cuts[3]])
    transition(t - at)
  if (subtitles) caption()
  if (t < 0.73)
    veil(0.53 * (1 - glide(t, 0, 0.73)), () => rect(0, 0, W, H, '#090212'))
  if (t > 43.3) {
    const q = glide(t, 43.3, 1.7)
    for (let i = 0; i < 24; i++)
      feather(
        (i % 8) * 308 - 432 + 520 * q,
        Math.floor(i / 8) * 510 - 1410 + 1940 * q + 167 * cos(i),
        3 + 6 * q,
        0.21 + i + 0.9 * q,
        q,
      )
    veil(q, () => {
      glow(960, 553, 1210, '#9f42ea')
      flare(960, 535, 756)
    })
    veil(glide(t, 44.18, 0.77), () => rect(0, 0, W, H, '#090511'))
  }
}
