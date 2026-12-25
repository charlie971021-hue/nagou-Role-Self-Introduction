import { cuts, cues, profile } from './timeline.js'
const { PI, sin, cos, abs } = Math,
  tau = PI * 2,
  W = 1920,
  H = 1080
const pearl = '#fffbdf',
  gold = '#ffdc24',
  ink = '#322044',
  pink = '#ff5076',
  aqua = '#2ed5d1',
  orange = '#ff891f'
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
const white = '#fffefd',
  night = '#3d2256',
  violet = '#e05522'
function pop(s, d = 0, l = 0.8) {
  const p = progress(s, d, l)
  return 1 - cos(p * 10) * (1 - p) ** 4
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
function reveal(s, str, x, y, size, spacing, vertical = false) {
  const parts = [...str].map((ch, i) => {
    const d = (i - (str.length - 1) / 2) * spacing
    const drift = Math.min(size * 0.065, 10) * sin(i * 2.5 + t * 3.2)
    return {
      ch,
      x: vertical ? drift : d,
      y: vertical ? d : drift,
      k: pop(s, i * 0.079, 0.85),
      i,
    }
  })
  place(x, y, 0, 1, () => {
    for (let layer = 0; layer < 3; layer++) {
      for (const { ch, x: X, y: Y, k, i } of parts) {
        place(X, Y, (i % 2 ? 1 : -1) * 0.065 + (k - 1) * 0.32, k, () => {
          if (layer === 0)
            text(ch, 0, size * 0.069, size, night, '#522250', size * 0.222)
          else if (layer === 1) text(ch, 0, 0, size, white, white, size * 0.194)
          else {
            const fill = grad(
              0,
              -size * 0.44,
              0,
              size * 0.45,
              ...[
                ['#ffe563', '#ffa000', '#f46500'],
                ['#ffafac', '#ff626b', '#db285e'],
                ['#6aeae2', '#10bfc9', '#147fc1'],
              ][i % 3],
            )
            text(ch, 0, 0, size, fill, fill, size * 0.014)
          }
        })
      }
    }
  })
}
function caption() {
  const cue = cues.find((a) => t >= a.start && t < a.end)
  if (!cue) return
  const k = 1 - (1 - progress(t, cue.start, 0.16)) ** 4
  // A little extra space for the five-character speaker name.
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
      text('梨茉查布布', -w / 2 + 123, -4, 36)
      text(cue.text, 122, -5, 48, night)
    },
    Math.min(k, (cue.end - t) * 16),
  )
}
function logo(x, y, k, s) {
  place(x, y, -0.055, k, () => {
    if (im.logo) {
      const w = 990,
        h = (w * im.logo.height) / im.logo.width
      c.drawImage(im.logo, -w / 2, -h / 2, w, h)
      return
    }
    place(0, 0, 0, pop(s, 0, 1.1), () => {
      box(-512, -290, 1024, 580, 92, '#fffffffa', ink, 9)
      mark(
        'M-294 -28 Q-35 -180 270 -97 M-236 210 Q0 310 234 166',
        null,
        '#905cb6',
        4,
      )
      mark(
        'M0 -245 Q50 -141 101 -100 Q42 -42 0 14 Q-42 -42 -101 -100 Q-50 -141 0 -245Z',
        white,
        '#7444ca',
        12,
      )
      mark('M0 -200 L70 -100 L0 7 L-70 -100Z', white, '#7444ca', 7)
      place(0, -100, 0, 1, () => {
        sparkle(0, 0, 66, '#9555cd')
        sparkle(0, 0, 34 + 9 * sin(t * 5), '#debfff')
      })
      for (const [i, ch] of [...'奈語宇俱樂部'].entries()) {
        c.font = '400 130px "Noto Sans TC"'
        c.textAlign = 'center'
        c.textBaseline = 'middle'
        c.fillStyle = '#222025'
        c.fillText(ch, (i - 2.5) * 152, 59)
      }
      sparkle(-298, 181, 24, '#988cce')
      sparkle(328, -82, 21, '#a884dc')
      for (const [X, Y] of [
        [-216, 169],
        [289, 158],
        [292, -44],
      ])
        dot(X, Y, 6, '#9461b9')
    })
  })
}
const beat = 0.4
const bounce = () => Math.pow(0.5 + 0.5 * cos((t * tau) / beat), 3)
function english(str, x, y, size, fill, edge, w = 0) {
  c.font = '700 ' + size + 'px Fredoka'
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  if (edge) {
    c.strokeStyle = edge
    c.lineWidth = w
    c.strokeText(str, x, y)
  }
  c.fillStyle = fill
  c.fillText(str, x, y)
}
function seal(path, fill, w = 5) {
  place(5, 9, 0, 1, () => mark(path, ink, ink, w + 12))
  mark(path, white, white, w + 15)
  mark(path, fill, ink, w)
}
function star(x, y, r, a = 0, col = gold) {
  place(x, y, a, r / 50, () => {
    seal(
      'M-7 -43 Q0 -57 7 -43 L18 -20 L43 -16 Q59 -13 47 -2 L28 16 L32 41 Q35 55 22 48 L0 36 L-22 48 Q-35 55 -32 41 L-28 16 L-47 -2 Q-59 -13 -43 -16 L-18 -20Z',
      col,
      4,
    )
    mark('M-28 -6L-10 -10L-2 -30', null, white, 6)
  })
}
function bolt(x, y, k, a = 0) {
  place(x, y, a, k, () => seal('M-9 -70H44L7 -13H44L-37 77L-13 14H-49Z', gold))
}
function heart(x, y, k, a = 0) {
  place(x, y, a, k, () => {
    seal('M0 49 C-97 -11 -38 -77 0 -34 C43 -76 93 -13 0 49Z', pink)
    mark('M-36 -12Q-35 -27 -24 -28', null, white, 7)
  })
}
function sun(x, y, k, a = 0, wink = false) {
  place(x, y, a, k, () => {
    place(0, 0, t * 0.65, 1, () => {
      for (let i = 0; i < 12; i++) {
        c.rotate(PI / 6)
        box(-16, -93, 32, 60, 16, white, ink, 4)
      }
    })
    dot(0, 6, 68, ink)
    dot(0, 0, 66, gold)
    ring(0, 0, 66, ink, 5)
    for (let i of [-1, 1]) {
      if (wink && i === 1) mark('M16 -19L32 -8L16 0', null, ink, 7)
      else box(i * 23 - 5, -22, 10, 25, 5, ink)
      place(i * 42, 12, 0, 1, () => box(-12, -6, 24, 12, 6, '#ff8466'))
    }
    mark('M-20 14 Q0 21 20 14 C16 47 -17 47 -20 14Z', pink, ink, 5)
  })
}
function ribbon(str, x, y, w, k = 1, r = 0, col = ink) {
  place(x, y, r, k, () => {
    box(-w / 2 + 5, -26, w, 76, 36, ink)
    box(-w / 2, -38, w, 76, 36, col, white, 7)
    english(str, 0, -1, 42, white)
    sparkle(-w / 2 + 40, 0, 13, gold)
    sparkle(w / 2 - 40, 0, 13, gold)
  })
}
const patterns = new Map()
function halftone(color, x, y, w, h, opacity = 0.3) {
  if (!patterns.has(color)) {
    const tile = document.createElement('canvas')
    tile.width = tile.height = 42
    const a = tile.getContext('2d')
    a.fillStyle = color
    for (let p of [10, 31]) {
      a.beginPath()
      a.arc(p, p, 5.6, 0, tau)
      a.fill()
    }
    patterns.set(color, c.createPattern(tile, 'repeat'))
  }
  place(
    x,
    y,
    0,
    1,
    () => {
      const d = (t * 24) % 42
      c.translate(d, d)
      rect(-42, -42, w + 42, h + 42, patterns.get(color))
    },
    opacity,
  )
}
function rays(x, y, color, n, angle) {
  place(x, y, angle, 1, () => {
    for (let i = 0; i < n; i++) {
      c.rotate(tau / n)
      c.beginPath()
      c.moveTo(0, 0)
      c.lineTo(-1500 / n, -2300)
      c.lineTo(4600 / n, -2300)
      c.closePath()
      c.fillStyle = color
      c.fill()
    }
  })
}
function rush(x, y, r, hue) {
  place(x, y, 0, 1, () => {
    for (let i = 0; i < 76; i++) {
      c.rotate(tau / 76)
      const m = r * (0.74 + random(i + Math.floor(t * 12)) * 0.51)
      c.beginPath()
      c.moveTo(0, -m)
      c.lineTo(-5, -1700)
      c.lineTo(i % 4 === 0 ? 53 : 15, -1700)
      c.closePath()
      c.fillStyle = hue
      c.fill()
    }
  })
}
function sprinkle(s, n = 78) {
  for (let i = 0; i < n; i++) {
    const x =
        2150 * fract(random(i + 234) + s * 0.035) - 114 + 50 * cos(i + s * 2),
      y =
        1210 * fract(random(i + 888) + s * (0.063 + 0.12 * random(i + 74))) - 55
    const col = [white, pink, aqua, gold, '#ff782e'][i % 5]
    if (i % 3) place(x, y, t * 2 + i, 1, () => box(-6, -12, 12, 24, 2, col))
    else sparkle(x, y, 13 + 9 * sin(i + s * 3), white, 0.25)
  }
}
function burst(s, x, y, maxR) {
  if (s < 0 || s > 1.18) return
  const p = progress(s, 0, 1.18)
  for (let i = 0; i < 26; i++) {
    const a = (tau * i) / 26 + p * 0.21,
      r = maxR * open(p) * (0.54 + 0.46 * random(i + 5)),
      k = sin(PI * p)
    const X = x + r * cos(a),
      Y = y + r * sin(a) + 150 * p * p
    if (i % 4 === 0) star(X, Y, 32 * k, a + 4 * p, i % 8 ? pink : gold)
    else
      place(X, Y, a + 7 * p, k, () =>
        box(-8, -18, 16, 36, 2, [white, pink, aqua][i % 3]),
      )
  }
}
function stage(x, y, theme = 0) {
  rect(
    0,
    0,
    W,
    H,
    theme === 0
      ? grad(0, 0, 300, H, '#fff774', '#ffce19', '#ff902d')
      : theme === 1
        ? grad(0, 0, W, H, '#27cec6', '#83f1f2', '#16a2d7')
        : grad(0, 0, W, H, '#ff8579', '#f84d85', '#ed3280'),
  )
  rays(x, y, '#fffbc04f', 19, t * 0.068)
  halftone(white, 0, 0, W, H, 0.35)
  glow(x, y, 769, '#ffffdbb5')
  for (let i = 0; i < 16; i++) {
    let x = 2200 * fract(i * 0.618 + t * 0.043) - 158,
      y = H * random(309 + i) + 40 * sin(3 * t + i)
    let r = 18 + i * 3
    ring(x, y, r, white, 6)
    dot(x, y, r - 5, [gold, pink, aqua][i % 3])
  }
  sprinkle(t)
}
function bubu(x, y, h, a = 0) {
  const w = (im.bubu.width / im.bubu.height) * h
  place(x, y + h * 0.24, a, 1, () =>
    c.drawImage(im.bubu, -w / 2, -h * 0.24, w, h),
  )
}
function zig(n, inside, outside) {
  const p = new Path2D()
  for (let i = 0; i < n * 2; i++) {
    const a = (tau * i) / (n * 2),
      r = i % 2 ? inside : outside * (0.92 + random(i) * 0.15)
    if (!i) p.moveTo(r, 0)
    else p.lineTo(r * cos(a), r * sin(a))
  }
  p.closePath()
  return p
}
function bang(x, y, sx, sy, col = white) {
  place(x, y, 0, 1, () => {
    c.scale(sx / 200, sy / 200)
    mark(zig(18, 145, 201), col, ink, 6)
  })
}
function opening(s) {
  stage(960, 540)
  const p = pop(s, 0.11, 1)
  place(960, 540, t * 0.077, p, () => {
    ring(0, 0, 423, white, 9)
    c.setLineDash([6, 26])
    ring(0, 0, 457, ink, 7)
    c.setLineDash([])
  })
  for (let i = 0; i < 10; i++) {
    const a = (tau * i) / 10 + s * 0.54
    star(
      960 + 752 * cos(a),
      540 + 428 * sin(a),
      pop(s, i * 0.034) * (43 + (i % 3) * 12),
      a,
      [gold, pink, aqua][i % 3],
    )
  }
  logo(960, 535 - 29 * bounce(), (1 + 0.027 * bounce()) * p, s - 0.06)
  burst(s - 0.23, 960, 480, 994)
  sun(398, 766 - 23 * bounce(), 1.33 * pop(s, 0.85), -0.21, true)
  bolt(1474, 237, 1.24 * pop(s, 1.25), 0.27)
}
function hello(s) {
  stage(1380, 440, 1)
  const zoom = glide(s, 0.2, 1.67),
    q = glide(s, 4.5, 2.85)
  place(1308, 566, -0.056, open(s, 0, 0.54), () => {
    dot(0, 0, 602, white)
    dot(0, 0, 583, '#ffda24')
    ring(0, 0, 591, ink, 8)
    c.setLineDash([24, 21])
    ring(0, 0, 559, white, 7)
  })
  rush(1378, 401, 810, '#fff9')
  const h = 2245 - 731 * zoom + 380 * q
  bubu(
    1351 + 280 * (1 - open(s, 0, 0.78)) - 70 * q + 21 * sin(t * 3),
    65 - 101 * (1 - zoom) - 15 * q - 16 * bounce(),
    h,
    0.016 * cos(t * 4),
  )
  if (s < 3.75) {
    const n = s < 2 ? 0 : 1,
      d = n ? s - 2 : s
    place(
      503,
      470,
      -0.11 + 0.04 * n,
      pop(d, 0.08) * (1 - glide(s, 3.19, 0.55)),
      () => {
        bang(0, 0, 504, 325)
        reveal(d - 0.19, n ? '大家好' : '哈囉', -20, -34, n ? 136 : 161, 161)
        ribbon(n ? 'HEY!' : 'HELLO!', 38, 136, 296, 1, 0.04, pink)
      },
    )
    sun(729, 188, 1.11 * pop(s, 0.64), 0.21, true)
  } else {
    place(534, 485, -0.067, 1, () => {
      ribbon('BU BU', -50, -208, 331, pop(s, 3.86), 0, ink)
      reveal(s - 4.04, '梨茉查布布', 1, -27, 170, 179)
      ribbon('SUNSHINE!', 0, 173, 427, pop(s, 5.25), 0, pink)
    })
    burst(s - 4.14, 487, 419, 561)
    bolt(134, 299, 1.29 * pop(s, 4.19), -0.12)
    star(945, 645 + 20 * sin(t * 4), 64 * pop(s, 4.72), 0.32)
  }
  heart(1702, 263 + 23 * cos(t * 3), 1.2 * pop(s, 1.24), 0.29)
  star(1742, 696 + 17 * sin(t * 2.7), 51, t * 0.93, gold)
}
function tape(x, y, a) {
  place(x, y, a, 1, () => {
    rect(-89, -27, 178, 54, '#ff7899ed')
    for (let i = -4; i <= 4; i++)
      line(i * 18 - 11, 23, i * 18 + 11, -23, '#ffbacf', 8)
  })
}
function energy(x, y, s) {
  const p = glide(s, 2.88, 2.19)
  place(x, y, -0.072, 1, () => {
    box(248, -22, 35, 72, 8, ink)
    box(-264, -56, 530, 123, 28, white, ink, 10)
    for (let i = 0; i < 10; i++) {
      const b = pop(p, i * 0.093, 0.3)
      box(i * 49 - 242, -33, 41, 78, 8, '#efe9ed')
      place(i * 49 - 222, 6, 0, b, () =>
        box(-20, -39, 41, 78, 8, i < 5 ? gold : i < 8 ? orange : pink),
      )
    }
    bolt(-272, 0, 1.19, -0.13)
    place(220, -63, 0.14, pop(s, 5.07), () =>
      english('100%', 0, 0, 83, pink, white, 14),
    )
  })
}
function profileScene(s) {
  stage(510, 486)
  // ruled stationery and a sticker photo
  place(432, 505, 0.069 + 0.024 * sin(s * 2), pop(s, 0, 1.04), () => {
    box(-360, -397, 720, 811, 19, ink)
    box(-370, -411, 720, 811, 19, white, ink, 7)
    rect(-343, -382, 665, 742, aqua)
    halftone(white, -303, -342, 625, 702, 0.27)
    tape(-5, -407, -0.09)
  })
  const z = glide(s, 0.8, 2.0) - glide(s, 7.7, 2.49)
  bubu(
    444 - 57 * z + 11 * sin(s * 2),
    65 - 12 * z + 18 * cos((PI * 2 * s) / 1.6) + 340 * (1 - pop(s, 0, 1.25)),
    932 + 514 * z,
    0.035 * cos(2 * s),
  )
  place(1332, 484, -0.038, open(s, 0, 0.56), () => {
    box(-437, -368, 903, 794, 36, ink)
    box(-455, -395, 905, 800, 36, pearl, ink, 9)
    for (let i = 0; i < 15; i++)
      line(-451, -334 + i * 48, 446, -334 + i * 48, '#9ddada66', 2)
    line(-396, -390, -396, 396, '#ff969899', 3)
    for (let j = -3; j <= 3; j++)
      box(j * 102 - 11, -426, 22, 64, 11, aqua, ink, 6)
    ribbon('PROFILE', 0, -361, 349, 1, 0, pink)
    reveal(s - 0.27, '梨茉查布布', 0, -243, 106, 115)
    profile.forEach(([label, value], i) => {
      const q = pop(s, 0.87 + i * 0.93, 0.77)
      place(
        241 * (1 - q),
        -101 + i * 103,
        0,
        1,
        () => {
          box(-364, -41, 728, 82, 41, white, '#ffbf39', 5)
          box(-356, -34, 212, 68, 34, i % 2 ? '#008b9d' : violet)
          text(label, -250, -2, 39)
          text(value, 92, -1, i === 4 ? 42 : 51, ink)
          if (i === 3) {
            dot(305, 0, 22, gold)
            ring(305, 0, 22, ink, 3)
          } else if (i < 3) sparkle(300, 0, 15, orange)
        },
        q,
      )
    })
    tape(410, 354, -0.64)
  })
  place(
    470,
    768 + 10 * sin(t * 3),
    0,
    pop(s, 1.25) * (1 - glide(s, 7.28, 0.5)),
    () => energy(0, 0, s),
  )
  burst(s - 5.11, 420, 739, 480)
  sun(907, 183 + 12 * sin(s * 4), 1.11 * pop(s, 0.43), -0.17, s > 5)
  star(1772, 579 + 20 * cos(t * 3), 51, 0.4 * sin(t * 2))
  heart(163, 312, 0.93 * pop(s, 6.23), -0.42)
}
function panel(d, draw) {
  const shape = new Path2D(d)
  c.save()
  c.clip(shape)
  draw()
  c.restore()
  mark(shape, null, ink, 13)
}
function comic(s) {
  const a = glide(s, 0, 3.6)
  rect(0, 0, W, H, pearl)
  panel('M-14 -12 H870 L686 1094 H-14Z', () => {
    rect(0, 0, 880, H, aqua)
    halftone(white, 0, 0, 880, H, 0.44)
    rays(360, 409, '#fcffff3e', 13, 0.1 * s)
    bubu(358 + 40 * a, 46 - 55 * a, 1850 + 500 * a, -0.082 + 0.057 * a)
    rush(357, 354, 508, '#25224884')
  })
  place(160, 708, -0.27, pop(s, 0.6), () =>
    english('?!', 0, 0, 168, gold, ink, 20),
  )
  place(1200 * (1 - open(s, 0.52, 0.55)), 0, 0, 1, () => {
    panel('M909 -10 H1934 V420 L816 574Z', () => {
      rect(790, 0, 1150, 580, pink)
      halftone(white, 790, 0, 1150, 580, 0.41)
      for (let j = 0; j < 8; j++) {
        let x = 750 + ((t * 670 + j * 271) % 1400)
        line(x - 156, 50 + j * 59, x, 30 + j * 59, '#ffcddc', 12)
      }
      sun(1127, 270 - 38 * bounce(), 1.73, -0.29, true)
      place(1536, 234, -0.15, 1, () =>
        english('HMM...', 0, 0, 116, white, ink, 19),
      )
    })
  })
  place(0, 731 * (1 - open(s, 1.08, 0.53)), 0, 1, () => {
    panel('M809 614 L1934 459 V1098 H724Z', () => {
      rect(720, 415, 1220, 698, gold)
      rays(1385, 778, '#fffbd8a8', 20, t * 0.08)
      bubu(1420, 323 + 29 * sin(t * 3), 2840, -0.087)
    })
    bolt(935, 791, 1.43, 0.27)
  })
  burst(s - 1.24, 1192, 705, 401)
}
function smile(s) {
  stage(998, 384, 2)
  rush(960, 494, 930, '#ffffffbd')
  const r = glide(s, 0, 2.7)
  place(944, 457, 0, 1, () => {
    ring(0, 0, 425 + 110 * r, white, 29)
    c.setLineDash([20, 24])
    ring(0, 0, 457 + 110 * r, ink, 6)
  })
  bubu(958, 21 - 111 * r + 9 * sin(t * 5), 2250 + 410 * r, -0.031 + 0.033 * r)
  for (let a of [-1, 1]) {
    place(960 + a * 617, 470, 0.114 * a, pop(s, a === 1 ? 0.54 : 0.17), () => {
      bang(0, 0, 308, 231)
      reveal(
        s - (a === 1 ? 0.54 : 0.17),
        a === 1 ? '笑容' : '保持',
        0,
        -4,
        163,
        166,
      )
    })
    heart(960 + 676 * a, 161 + 30 * sin(t * 4 + a), 1.14, 0.29 * a)
    star(960 + a * 730, 746 - 39 * bounce(), 72, 0.53 * a)
  }
  burst(s - 0.46, 962, 454, 1090)
}
function search(s) {
  stage(640, 515)
  const x = 648 + 76 * sin(2 * s),
    y = 440 + 36 * cos(2.58 * s)
  place(x + 413, y + 330, 0.71, 1, () =>
    box(-208, -47, 552, 115, 52, pink, ink, 22),
  )
  dot(x, y, 408, ink)
  dot(x, y, 388, white)
  dot(x, y, 368, aqua)
  c.save()
  c.beginPath()
  c.arc(x, y, 355, 0, tau)
  c.clip()
  halftone(white, x - 318, y - 315, 686, 680, 0.51)
  bubu(675 + 55 * cos(s * 2), 125 - 173 * glide(s, 0, 2.25), 2490, 0.055)
  c.restore()
  ring(x, y, 353, ink, 6)
  place(1425, 410, -0.142, 1, () => {
    bang(0, 0, 484, 319, pearl)
    reveal(s - 0.24, '找到', 0, -14, 196, 200)
    ribbon('CHECK!', 0, 171, 325, pop(s, 0.88), 0, aqua)
  })
  sparkle(x - 275, y - 247, 56, white, t)
  sun(1736, 798, 1.22 * pop(s, 1.22), 0.3, true)
}
function discovery(s) {
  stage(1218, 460, 1)
  for (let i = 0; i < 3; i++) {
    place(1405 - 95 * i, 464, 0, 0.94, () => {
      dot(0, 0, 512, [pink, gold, pearl][i])
    })
  }
  bubu(
    1329,
    58 - 25 * bounce() + 300 * (1 - pop(s)),
    1597 + 114 * sin(s * 2),
    0.034 * sin(s * 3),
  )
  place(489, 447, -0.104, 1, () => {
    ribbon('WOW!', -135, -219, 331, pop(s, 0.16), 0, ink)
    reveal(s - 0.18, '更多', -77, -33, 176, 183)
    reveal(s - 0.59, '有趣的事', 10, 167, 181, 187)
  })
  sun(774, 196, 1.21 * pop(s, 0.5), 0.31, true)
  burst(s - 0.68, 446, 547, 635)
}
function wave(d) {
  if (abs(d) > 0.44) return
  const p = glide(d, -0.44, 0.88)
  place(-1550 + 5020 * p, 540, -0.31, 1, () => {
    for (let j = 0; j < 5; j++) {
      const x = -1430 + j * 580
      rect(x, -1000, 587, 2000, [pink, pearl, gold, aqua, ink][j])
      for (let n = -2; n < 3; n++)
        star(
          x + 292,
          n * 370,
          111,
          0.31 * t,
          [white, aqua, orange, pink, gold][j],
        )
    }
  })
}
function manga(s) {
  if (s < 3.05) comic(s)
  else if (s < 5.64) smile(s - 3.05)
  else if (s < 7.98) search(s - 5.64)
  else discovery(s - 7.98)
  for (const d of [3.05, 5.64, 7.98]) {
    if (abs(d - s) < 0.18)
      rect(
        0,
        0,
        W,
        H,
        'rgba(255,254,237,' + (1 - glide(abs(d - s), 0.02, 0.16)) + ')',
      )
  }
}
function finish(s) {
  stage(960, 425)
  const p = glide(s, 0.15, 1.83),
    jump = bounce(),
    u = glide(s, 7.39, 1.12)
  place(960, 506, t * 0.09, 1, () => {
    dot(0, 0, 478, pearl)
    ring(0, 0, 463, pink, 16)
    c.setLineDash([16, 24])
    ring(0, 0, 441, ink, 6)
  })
  for (const side of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const x = 960 + side * (579 + 111 * i)
      place(x, 1090, 0.18 * side + 0.057 * sin(t * 4 + i), 1, () => {
        box(
          -30,
          -500 + 59 * sin(t * 4 + i),
          60,
          680,
          28,
          [pink, aqua, orange, pearl][i],
          white,
          9,
        )
      })
    }
  }
  const h = 1330 - 500 * p + 35 * u
  place(
    960,
    893 + 37 * u,
    0,
    1,
    () => {
      c.scale(1, 0.088)
      dot(0, 0, 216, ink)
    },
    0.27,
  )
  bubu(934, 59 - 20 * jump + 14 * sin(s * 4), h, 0.021 * sin(t * 4))
  if (s < 3.18) {
    place(376, 353, -0.111, 1, () => reveal(s - 0.37, '準備', 0, 0, 179, 187))
    place(1557, 367, 0.11, 1, () => reveal(s - 0.74, '好了嗎', 0, 0, 147, 147))
    place(1690, 165, 0.2, pop(s, 1), () =>
      english('?', 0, 0, 191, white, ink, 18),
    )
  } else {
    place(373, 375, -0.123, 1, () => reveal(s - 3.26, '一起', 0, 0, 194, 206))
    place(1565, 366, 0.08, 1, () => reveal(s - 4.78, '出發', 0, 0, 197, 205))
    ribbon('LET’S GO!', 1558, 571, 435, pop(s, 5.14), 0.07, pink)
  }
  sun(294, 697 - 33 * jump, 1.49 * pop(s, 0.14), -0.11, true)
  star(1480, 160, 67 * pop(s, 3.52), t * 0.7)
  for (let d of [1.02, 3.21, 5.05, 6.46]) burst(s - d, 960, 591, 1160)
  if (s > 7.9) {
    const f = glide(s, 7.9, 1.58)
    place(964, 521, -1.3 + 1.3 * f, f, () => {
      for (let i = 0; i < 5; i++) {
        c.rotate(0.11)
        mark(
          zig(5, 915 - i * 125, 2077 - i * 235),
          [ink, pink, white, aqua, gold][i],
        )
      }
    })
    dot(960, 540, 1120 * glide(s, 8.94, 0.91), pearl)
  }
}
export function paint(ctx, time, images) {
  c = ctx
  t = time
  im = images
  c.lineCap = 'round'
  c.lineJoin = 'round'
  c.imageSmoothingQuality = 'high'
  const i = cuts.findLastIndex((a) => a <= t)
  ;[opening, hello, profileScene, manga, finish][i](t - cuts[i])
  caption()
  for (let j = 1; j < cuts.length - 1; j++) {
    const d = t - cuts[j]
    if (j % 2 === 0) wave(d)
    else if (abs(d) < 0.51) {
      const f = 1 - glide(abs(d), 0.028, 0.48)
      place(960, 540, 3 * d, f, () => {
        dot(0, 0, 1170, ink)
        dot(0, 0, 1120, gold)
        rays(0, 0, '#fff6', 17, 0.2)
        sun(0, 0, 2.5, 0, true)
      })
    }
  }
}
