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
      box(-w / 2, -49, w, 105, 54, '#79353160')
      box(-w / 2, -51, w, 98, 49, '#fffffffa', violet, 6)
      box(-w / 2 + 11, -40, 224, 76, 38, violet)
      text('甘諾璃可', -w / 2 + 123, -4, 36)
      text(cue.text, 122, -5, 48, night)
    },
    Math.min(k, (cue.end - t) * 16),
  )
}
const night = '#67382e',
  violet = '#c64c68',
  white = '#ffffff',
  pearl = '#fff9df',
  pink = '#fa698b',
  berryRed = '#d83750',
  cocoa = '#7c4335',
  cream = '#fff6dd',
  mint = '#84d6bc'
function pop(s, delay = 0, duration = 1.05) {
  const p = progress(s, delay, duration)
  return 1 - cos(9.1 * p) * (1 - p) ** 4.6
}
function ellipse(x, y, w, h, color, border, weight = 3) {
  c.beginPath()
  c.ellipse(x, y, w, h, 0, 0, tau)
  if (border) {
    c.strokeStyle = border
    c.lineWidth = weight
    c.stroke()
  }
  c.fillStyle = color
  c.fill()
}
function within(p, draw) {
  c.save()
  c.clip(typeof p === 'string' ? new Path2D(p) : p)
  draw()
  c.restore()
}
function dashed(f) {
  c.save()
  c.setLineDash([12, 13])
  f()
  c.restore()
}
const heartPath =
  'M0 43C-20 27 -55 8 -50 -21Q-40 -59 0 -29Q40 -59 50 -21C55 8 20 27 0 43Z'
function heart(x, y, k, a = 0, col = pink, trim = white) {
  place(x, y, a, k, () => {
    mark(heartPath, col, trim, 5)
    mark('M-36 -14Q-33 -30 -20 -28', null, '#ffffffcb', 6)
  })
}
function bow(x, y, k, angle = 0, col = pink) {
  place(x, y, angle, k, () => {
    for (const side of [-1, 1]) {
      c.save()
      c.scale(side, 1)
      mark('M0 7Q43 41 88 44L60 64L59 91Q14 70 -5 14Z', col, cocoa, 4)
      mark('M4 -1Q89 -83 91 -31L92 30Q89 68 4 10Z', col, cocoa, 5)
      mark('M19 0Q67 -23 70 10Q59 22 19 0', '#a720444a')
      mark('M36 -15Q56 -30 74 -29', null, '#fff5d88f', 6)
      c.restore()
    }
    box(-19, -22, 38, 47, 13, '#ffb4ad', cocoa, 8)
    heart(0, 1, 0.26, 0, '#ffed9a', cocoa)
  })
}
function strawberry(x = 0, y = 0, k = 1, a = 0) {
  place(x, y, a, k, () => {
    mark(
      'M-64 -11C-72 -72 65 -78 65 -14C65 21 21 82 -4 76C-26 74 -61 27 -64 -11Z',
      grad(-40, -60, 18, 66, '#ff999a', '#fd5161', '#da2e46'),
      '#993b39',
      5,
    )
    for (const [i, n] of [4, 5, 4, 3, 2].entries()) {
      for (let j = 0; j < n; j++)
        ellipse(
          (j - (n - 1) / 2) * (i < 2 ? 21 : 19),
          -19 + 18 * i,
          2.9,
          4.9,
          '#ffe4a1',
        )
    }
    mark('M-4 -43Q-18 -77 -7 -93', null, '#638752', 9)
    mark(
      'M0 -51Q-16 -79 -48 -79L-34 -59Q-54 -59 -73 -42L-25 -39L-35 -19L5 -36L33 -19L27 -40L69 -43Q58 -60 33 -59L45 -76Q22 -77 0 -51Z',
      '#83bb6b',
      '#507944',
      4,
    )
    mark('M-50 -8Q-50 -23 -40 -26', null, '#fff6e4cb', 7)
  })
}
function dollop(x, y, k = 1) {
  place(x, y, 0, k, () => {
    mark(
      'M-41 20C-49 -14 -8 -18 2 -46Q25 -29 23 -17Q51 -4 39 22Q24 39 2 31Q-27 42 -41 20',
      cream,
      '#b9684c',
      3.2,
    )
    mark(
      'M13 -21Q12 -8 -15 6Q-27 15 -21 24M27 -6Q24 10 4 15Q0 17 0 25',
      null,
      '#eebda6',
      4,
    )
  })
}
function cake() {
  mark('M-104 -38L16 -90L104 -38V87H-104Z', '#f8b269', cocoa, 6)
  rect(-101, 4, 202, 42, '#fffcdb')
  for (let i = -1; i <= 1; i++) {
    const x = i * 61
    mark('M' + (x - 24) + ' 42 q22 -67 48 0Z', '#ff6b6b')
    ellipse(x, 36, 6, 8, '#ffcac3')
  }
  mark(
    'M-104 -40H104V-14Q95 9 77 -10Q68 -23 53 -3Q33 11 22 -15Q3 -24 -5 -1Q-18 24 -33 -3Q-38 -22 -55 -12Q-66 9 -79 -7Q-91 -17 -104 -8Z',
    '#fffbe5',
    cocoa,
    3,
  )
  mark('M-104 -40L16 -90L104 -40Z', '#fff6dc', cocoa, 4)
  for (const i of [-1, 0, 1]) dollop(i * 64, -54, 0.88)
  strawberry(0, -111, 0.73, 0.19)
  for (let i = -2; i <= 2; i++) ellipse(43 * i, 64, 3, 4, '#d18241')
}
function custard() {
  ellipse(0, 66, 135, 42, '#fffdfa', cocoa, 9)
  ellipse(0, 68, 108, 27, '#ffd4ae', '#e4906c', 4)
  mark(
    'M-68 -46Q0 -81 68 -46L96 48C96 89 -96 89 -96 48Z',
    grad(-94, 0, 95, 0, '#f3a943', '#ffe493', '#fff6b7', '#ffce63'),
    cocoa,
    5,
  )
  mark(
    'M-70 -47H70L77 -17Q61 -27 58 -1Q54 14 42 4Q37 -22 14 -13Q-8 -3 -46 -19Q-69 -22 -77 -12Z',
    '#bf623a',
  )
  ellipse(0, -46, 70, 21, '#ac512e', cocoa, 6)
  dollop(-6, -85, 0.92)
  mark('M15 -120Q26 -150 57 -151', null, '#71864b', 5)
  dot(13, -115, 22, berryRed)
  dot(8, -122, 7, white)
  mark('M-56 -4L-62 26', null, '#fffbc2', 10)
}
function macaron(x, y, k, angle, col) {
  place(x, y, angle, k, () => {
    box(-93, -26, 186, 52, 25, cream, cocoa, 7)
    for (const d of [-1, 1]) {
      c.save()
      c.scale(1, d)
      mark(
        'M-96 -15C-102 -86 102 -86 96 -15Q94 -7 0 -7Q-94 -7 -96 -15Z',
        col,
        cocoa,
        4,
      )
      for (let i = -4; i <= 4; i++)
        dot(i * 20, -16 + 2 * sin(i), 7, '#ffffff65')
      mark('M-54 -38Q-37 -49 -18 -48', null, '#fffbea99', 8)
      c.restore()
    }
  })
}
function cookie(x, y, k, a = 0) {
  place(x, y, a, k, () => {
    dot(0, 0, 77, cocoa)
    dot(0, -4, 73, '#f5b565')
    dot(0, -7, 65, '#ffd090')
    for (let i = 0; i < 10; i++) {
      c.rotate(tau / 10)
      dot(0, 54, 5, '#cc743f')
    }
    heart(0, -4, 0.82, 0.07, '#eb5261', '#b15c42')
  })
}
function tea() {
  mark('M81 -23C174 -86 170 40 60 45', null, cocoa, 29)
  mark('M81 -23C174 -86 170 40 60 45', null, cream, 20)
  ellipse(0, 67, 146, 32, white, cocoa, 10)
  ellipse(0, 67, 118, 19, '#ffd9da')
  mark(
    'M-107 -52Q-101 76 0 69Q102 72 106 -52Z',
    grad(0, -61, 0, 72, '#fffbee', '#ffe2da', '#ffa2a1'),
    cocoa,
    6,
  )
  ellipse(0, -51, 106, 26, cream, cocoa, 8)
  ellipse(0, -48, 92, 18, '#a74922')
  ellipse(0, -46, 80, 14, '#db7240')
  heart(0, 16, 0.69)
}
function dessert(id) {
  if (id === 0) cake()
  if (id === 1) custard()
  if (id === 2) {
    macaron(-12, 23, 0.91, 0.15, mint)
    macaron(8, -69, 0.91, -0.21, '#ff99b8')
  }
  if (id === 3) strawberry()
  if (id === 4) cookie(0, 0, 1)
  if (id === 5) tea()
}
// A white die-cut edge and a warm low shadow, cached at twice design size.
const stamps = new Map()
function sticker(id, x, y, k = 1, a = 0) {
  if (!stamps.has(id)) {
    const make = () => {
      const el = document.createElement('canvas')
      el.width = 800
      el.height = 800
      return el
    }
    const old = c,
      raw = make(),
      result = make()
    c = raw.getContext('2d')
    c.save()
    c.translate(400, 400)
    c.scale(2, 2)
    c.lineJoin = 'round'
    dessert(id)
    c.restore()
    c = result.getContext('2d')
    for (let i = 0; i < 20; i++)
      c.drawImage(raw, 19 * cos((i * tau) / 20), 19 * sin((i * tau) / 20))
    c.globalCompositeOperation = 'source-in'
    rect(0, 0, 800, 800, white)
    c.globalCompositeOperation = 'source-over'
    c.drawImage(raw, 0, 0)
    c = old
    stamps.set(id, result)
  }
  place(x, y, a, k, () => c.drawImage(stamps.get(id), -200, -200, 400, 400))
}
function floatSweet(id, x, y, k, a = 0, delay = 0) {
  sticker(
    id,
    x + 10 * sin(t * 1.4 + id),
    y + 21 * cos(t * 1.92 + x),
    k * pop(t, delay),
    a + 0.12 * sin(y + t * 1.64),
  )
}
function title(str, x, y, size, s, angle = 0, spacing = 1.11) {
  place(x, y, angle, 1, () => {
    const steps = [...str].map((ch, i) => ({
      ch,
      i,
      k: pop(s, 0.105 * i, 0.98),
      dx: (i - (str.length - 1) / 2) * spacing * size,
    }))
    for (let layer = 0; layer < 4; layer++)
      for (const { ch, i, k, dx } of steps) {
        place(
          dx,
          (1 - k) * 41 + sin(t * 2.85 + i * 1.6) * size * 0.039,
          0.045 * sin(i * 4) + 0.1 * (k - 1),
          k,
          () => {
            if (layer === 0)
              text(ch, 0, size * 0.084, size, cocoa, cocoa, size * 0.215)
            if (layer === 1) text(ch, 0, 0, size, white, white, size * 0.206)
            if (layer === 2) text(ch, 0, 0, size, cocoa, cocoa, size * 0.036)
            if (layer === 3) {
              const fill = grad(
                0,
                -size * 0.48,
                0,
                size * 0.45,
                ...(i % 2
                  ? ['#ffdfad', '#d88757', '#ab5247']
                  : ['#ffc7cf', '#ff7090', '#e63d70']),
              )
              text(ch, 0, 0, size, fill)
            }
          },
        )
      }
  })
}
function sash(str, x, y, w, s, angle = 0, col = cocoa) {
  place(x, y, angle, pop(s), () => {
    for (let side of [-1, 1]) {
      c.save()
      c.scale(side, 1)
      c.translate(w / 2 - 27, 0)
      mark('M0 0H104L77 41L104 80H-10Z', col, white, 5)
      mark('M-10 80L28 42H-10Z', night)
      c.restore()
    }
    box(-w / 2, -47, w, 95, 21, col, white, 11)
    dashed(() => {
      line(-w / 2 + 19, -36, w / 2 - 19, -36, '#fff3de', 2)
      line(-w / 2 + 19, 36, w / 2 - 19, 36, '#fff3de', 2)
    })
    text(str, 0, -3, 47, cream)
    for (let d of [-1, 1])
      heart(d * (w / 2 - 49), -2, 0.33, 0, '#ffb5ae', cream)
  })
}
function air(s, top = false) {
  for (let i = 0; i < (top ? 31 : 65); i++) {
    const u = random(i + 330),
      v = random(i + 196)
    const x = top
      ? (i % 2 ? W : 0) + (i % 2 ? -1 : 1) * (114 * u + 38 * sin(s * 0.63 + i))
      : W * u + 64 * sin(s * 0.53 + i)
    const y = 1290 * fract(v - s * (0.042 + 0.051 * random(i + 111))) - 100
    if (i % 4 === 0)
      heart(
        x,
        y,
        0.21 + 0.4 * u,
        0.4 * sin(t * 2 + i),
        i % 8 ? pink : '#ffad9e',
        white,
      )
    else if (i % 4 === 1)
      sparkle(x, y, (9 + 17 * v) * (0.67 + 0.33 * cos(4 * t + i)), white, 0.1)
    else
      place(x, y, t * 0.83 + i, 1, () =>
        box(
          -5,
          -14,
          10,
          28,
          5,
          [cream, '#f98783', mint, '#fff3bf', '#ff6693'][i % 5],
        ),
      )
  }
}
function lace(x, y, r, col, angle = 0) {
  place(x, y, angle, r / 510, () => {
    for (let i = 0; i < 36; i++) {
      const a = (i * tau) / 36
      dot(cos(a) * 477, sin(a) * 477, 51, white)
      dot(cos(a) * 500, sin(a) * 500, 11, col)
    }
    dot(0, 0, 477, white)
    dot(0, 0, 463, col)
    ring(0, 0, 469, '#dc987a', 2.5)
    dashed(() => ring(0, 0, 444, white, 6))
    for (let j = 0; j < 36; j++) {
      c.rotate(tau / 36)
      mark('M-36 -430Q0 -361 36 -430', null, '#ffffffa3', 4)
      dot(0, -414, 5, cream)
    }
  })
}
function checks(y = 0, depth = 1080, w = 75, tint = '#f9859980') {
  c.save()
  c.beginPath()
  c.rect(0, y, W, depth)
  c.clip()
  for (let i = -2; i < 32; i++)
    rect(i * w * 2 + ((t * 21) % (w * 2)), y, w, depth, tint)
  for (let i = 0; i < depth / w; i += 2) rect(0, y + i * w, W, w, tint)
  c.restore()
}
function room(kind = 0) {
  rect(
    0,
    0,
    W,
    H,
    grad(
      0,
      0,
      410,
      H,
      ...[
        ['#fff1c8', '#ffdabe', '#ffc1af'],
        ['#fff1cb', '#ffe7d7', '#ffd6b9'],
        ['#ff7095', '#ffacb4', '#ff819b'],
      ][kind],
    ),
  )
  if (kind === 0) checks(0, H, 79, '#ff8b992d')
  if (kind === 1)
    for (let i = -2; i < 17; i++)
      rect(146 * i + 24 * sin(t * 0.5), 0, 63, H, '#ffa09245')
  if (kind === 2)
    for (let j = 0; j < 13; j++)
      for (let i = -1; i < 22; i++)
        dot(i * 102 + (j % 2) * 51 + ((t * 17) % 102), j * 93, 12, '#ffffff56')
  air(t)
}
function canopy(y) {
  place(0, y, 0, 1, () => {
    for (let i = 0; i < 17; i++) {
      const x = i * 120 - 61
      box(x, -178, 120, 254, 57, '#a94d4750')
      box(x, -180, 121, 245, 56, i % 2 ? cream : '#f78593')
      if (i % 2 === 0) heart(x + 60, 17, 0.42, 0, '#fff4dd', white)
    }
    dashed(() => line(0, -17, W, -17, '#ffffffd9', 4))
  })
}
function wave(y, amp, frequency, col, phase, dir = 1) {
  c.beginPath()
  c.moveTo(-5, dir * 1600)
  for (let x = -6; x < W + 17; x += 12)
    c.lineTo(
      x,
      y +
        amp *
          (sin(phase + x * frequency) +
            0.31 * sin(1.71 * phase + 0.39 * x * frequency)),
    )
  c.lineTo(W + 10, dir * 1600)
  c.closePath()
  c.fillStyle = col
  c.fill()
}
function icing(y, a = 32) {
  for (const [i, col] of ['#b0624e', '#ffb4b0', white, cream].entries())
    wave(y + i * 15, a, 0.0105, col, t * 1.8 + i * 0.1)
}
function spritz(s, x, y, r) {
  if (s < 0 || s > 1.48) return
  const p = s / 1.48
  for (let j = 0; j < 23; j++) {
    const a = (tau * j) / 23 + 0.09 * p,
      d = r * (0.62 + 0.38 * random(j)) * open(p)
    const X = x + cos(a) * d,
      Y = y + sin(a) * d + 134 * p * p
    if (j % 3) sparkle(X, Y, (16 + random(j) * 17) * sin(PI * p), white, a + t)
    else heart(X, Y, 0.57 * sin(PI * p), a / 9, pink)
  }
}
function rico(x, y, k, a = 0, px = 542, py = 0) {
  place(x, y, a, k, () => c.drawImage(im.rico, -px, -py))
}
function greeting(s) {
  room()
  const ease = glide(s, 0.39, 2.16),
    lean = glide(s, 4.57, 3.43)
  const x = 930 + 436 * ease - 30 * lean
  lace(x, 525, 643 - 82 * ease, '#ff92a4', 0.058 * t)
  canopy(-24 + 9 * sin(t))
  const k = 2.56 - 1.32 * ease + 0.23 * lean
  rico(
    x + 11 * sin(s * 2),
    427 - 111 * ease + 22 * lean + 9 * cos(t * 3),
    k,
    -0.034 + 0.026 * sin(t * 1.69),
    551,
    189,
  )
  icing(956 + 16 * sin(2 * t))
  const left = 495 - 255 * (1 - ease)
  if (s < 3.49) {
    place(
      419 + 32 * ease,
      431,
      -0.127,
      pop(s, 0.61) * (1 - glide(s, 2.5, 0.83)),
      () => {
        box(-302, -129, 604, 258, 126, white, '#f19b8d', 12)
        mark('M242 54L342 127L197 101Z', white)
        title('大家好呀', 0, -13, 107, s - 0.8)
      },
    )
  } else {
    title('甘諾璃可', left + 34, 471, 182, s - 3.49, -0.075)
    sash('甜美・可愛・喜愛甜點', left + 98, 689, 639, s - 3.8, -0.074)
    bow(501, 230, pop(s, 3.5) * 1.15, -0.045)
  }
  floatSweet(3, 156, 223, 1.04, -0.32, 0.31)
  floatSweet(0, 160, 873, 0.91, 0.13, 1.71)
  floatSweet(2, 1716, 860, 1.12, -0.19, 0.93)
  floatSweet(4, 1768, 236, 0.89, 0.21, 0.7)
  spritz(s - 3.59, 502, 470, 557)
}
function menu(s) {
  room(1)
  const p = glide(s, 0, 4.8),
    q = glide(s, 5.6, 4.4)
  lace(433, 506, 543, '#ed8e83', -0.044 * t)
  rico(
    454 + 25 * p + 12 * cos(t * 2),
    343 - 45 * p + 18 * q + 12 * cos(s * 2),
    1.58 - 0.42 * p + 0.2 * q,
    0.015 * sin(s * 1.6),
    537,
    188,
  )
  icing(922, 24)
  const x = 1352
  place(
    x,
    446 + 94 * (1 - open(s, 0, 1.13)),
    -0.026 + 0.014 * sin(s),
    0.91 + 0.09 * pop(s, 0, 1.32),
    () => {
      box(-434, -346, 875, 737, 86, '#a9544354')
      box(-445, -371, 890, 739, 78, '#ab6649', white, 13)
      box(-422, -348, 844, 693, 61, '#fff8ea', '#f9c791', 16)
      dashed(() => {
        c.beginPath()
        c.roundRect(-402, -327, 804, 651, 50)
        c.strokeStyle = '#da986b'
        c.lineWidth = 4
        c.stroke()
      })
      title('甘諾璃可', 0, -239, 99, s - 0.16)
      bow(-336, -286, 0.77, -0.28)
      bow(333, -285, 0.77, 0.27)
      for (const [i, [key, value]] of profile.entries()) {
        const a = open(s, 0.43 + i * 0.37, 0.85)
        place(
          69 * (1 - a),
          -94 + i * 106,
          0,
          1,
          () => {
            box(-345, -34, 201, 68, 34, i % 2 ? cocoa : '#d95674')
            text(key, -246, -3, 38, white)
            text(value, 111, -5, i === 3 ? 40 : 53, night)
            if (i < 3) dashed(() => line(-326, 52, 334, 52, '#edc2ae', 3))
            if (i === 3)
              for (let j = 0; j < 3; j++) {
                dot(-60 + 168 * j, 45, 16, cocoa)
                dot(-60 + 168 * j, 45, 13, [cream, '#ff91a6', '#8b5040'][j])
              }
          },
          a,
        )
      }
    },
  )
  for (const [i, delay] of [3.2, 5.04, 6.49].entries()) {
    const x = 244 + i * 275,
      dt = s - delay
    if (dt > 0) {
      place(x, 742 + 62 * (1 - open(dt)), 0.105 * (i - 1), pop(dt), () => {
        dot(0, 0, 129, cream)
        ring(0, 0, 125, '#ec8a91', 6)
        sticker(i, 0, 29 + 7 * sin(dt * 3), 0.72, 0.09 * sin(dt * 2))
        box(-113, 77, 226, 64, 31, i === 1 ? cocoa : '#d95674', white, 8)
        text(['草莓蛋糕', '布丁', '小點心'][i], 0, 106, 38)
      })
      spritz(dt, x, 741, 181)
    }
  }
}
function craving(s) {
  room(2)
  const q = glide(s, 0.25, 5.9)
  lace(1380, 510, 631, cream, t * 0.064)
  rico(
    1390 - 38 * q,
    398 - 60 * q + 16 * cos(s * 1.5),
    2.05 - 0.55 * q,
    0.01 + 0.04 * sin(t * 1.43),
    552,
    188,
  )
  // A chain of small clouds opens into a daydream.
  for (let j = 0; j < 3; j++)
    dot(
      1042 - 82 * j,
      266 + 92 * j,
      (26 + j * 17) * pop(s, 0.1 + j * 0.1),
      white,
    )
  place(491, 455, -0.045 + 0.038 * cos(t), pop(s, 0.28, 1.35), () => {
    for (let i = 0; i < 12; i++) {
      const a = (i * tau) / 12
      dot(306 * cos(a), 210 * sin(a), 129, white)
    }
    ellipse(0, 0, 361, 243, white)
    const n = glide(s, 2.3, 1.36)
    const scale = 1.23 + 0.26 * n + 0.09 * cos(2.3 * s)
    const bite = pop(s, 4.25, 0.64)
    place(-19, 10 + 43 * (1 - n), -0.17 + 0.1 * sin(t * 2), scale, () => {
      sticker(0, 0, 0)
      // Three scallops cut a bite from the sponge, then crumbs fall away.
      for (const [u, v, r] of [
        [98, 20, 22],
        [81, 48, 26],
        [97, 76, 21],
      ])
        dot(u, v, r * bite, white)
    })
    const crumbs = progress(s, 4.25, 1.16)
    if (crumbs > 0 && crumbs < 1)
      for (let j = 0; j < 9; j++) {
        const u = sin(j * 23 + 4)
        dot(
          117 + u * 98 * crumbs,
          66 - 91 * crumbs * (j % 3) + 224 * crumbs * crumbs,
          9 * sin(PI * crumbs),
          j % 2 ? '#fbb950' : pink,
        )
      }
    strawberry(-272, -88, 0.69 * pop(s, 1.23), -0.41)
    sticker(1, 237, 5, 0.72 * pop(s, 1.68), 0.21)
    heart(172, -181, 0.86 * pop(s, 2.16), 0.21)
    heart(-198, 116, 0.68 * pop(s, 1.5), -0.19)
  })
  icing(964)
  title('好想吃一口', 550, 766, 146, s - 3.17, -0.084, 1.08)
  spritz(s - 3.42, 548, 744, 413)
}
function cloud(x, y, k) {
  place(x, y, 0, k, () => {
    box(-167, 0, 334, 78, 42, white)
    dot(-63, 0, 71, white)
    dot(21, -18, 103, white)
    dot(106, 15, 53, white)
  })
}
function sky() {
  rect(0, 0, W, H, grad(0, 0, 0, H, '#85dcdf', '#fff2cd', '#ffbea8'))
  for (let i = 0; i < 8; i++)
    cloud(
      fract(i * 0.618 + 0.017 * t) * 2400 - 240,
      120 + random(i + 67) * 480,
      0.48 + 0.7 * random(i + 1),
    )
}
function teaTime(s) {
  sky()
  const p = open(s, 0, 1.62),
    q = glide(s, 1.7, 4.1)
  for (let i = 0; i < 5; i++) {
    const x = -30 + 481 * i - 37 * q
    rect(x, 0, 28, H, '#dd885f')
    rect(x, 0, 21, H, cream)
  }
  rect(0, 438 - 29 * q, W, 31, '#faad87')
  rect(0, 438 - 29 * q, W, 24, cream)
  canopy(5 - 61 * q)
  rico(
    552 + 82 * q,
    334 + 21 * cos(t * 1.76) - 193 * (1 - p),
    1.25 + 0.26 * q,
    0.01 - 0.04 * q,
    552,
    191,
  )
  rect(0, 744, W, 359, '#fff4db')
  checks(746, 360, 92, '#ff7b9c51')
  line(0, 743, W, 743, cocoa, 9)
  line(0, 751, W, 751, cream, 13)
  // Steam forms small hearts over the cup.
  const x = 1387 - 121 * q
  for (let j = 0; j < 4; j++) {
    const k = fract(j / 4 + s * 0.48)
    heart(
      x + 42 * sin(8 * k),
      623 - 227 * k,
      sin(k * PI) * 0.47,
      0.24 * cos(j + k * 6),
      '#ff90a9',
      white,
    )
  }
  sticker(5, x, 684, 1.62 * pop(s, 0.11))
  sticker(4, x + 211, 799, 0.94 * pop(s, 0.44), 0.18)
  sticker(2, 279, 793, 1.17 * pop(s, 0.45), -0.15)
  sticker(3, 170, 826, 0.76 * pop(s, 0.75), 0.26)
  if (s < 2.48) {
    place(1375, 291, -0.08, pop(s, 0.23) * (1 - glide(s, 1.76, 0.72)), () => {
      sash('下午茶', 0, 0, 352, s - 0.24, -0.02)
    })
  } else {
    title('一起休息吧', 1389, 299, 133, s - 2.48, -0.049)
    spritz(s - 3.26, 1372, 269, 507)
  }
}
function house(x, y, k, i) {
  place(x, y, 0, k, () => {
    const ginger = i % 2 ? '#ce8257' : '#f0a96a'
    box(-134, -90, 268, 311, 15, ginger, cocoa, 10)
    mark('M-166 -85L0 -261L166 -85Z', ginger, cocoa, 6)
    mark('M-157 -83L0 -252L157 -83', null, cocoa, 36)
    mark('M-157 -83L0 -252L157 -83', null, white, 27)
    for (let j = -2; j <= 2; j++) dot(j * 66, -81, 28, cream)
    heart(0, -151, 0.78)
    box(-48, 46, 96, 162, 47, cocoa, white, 11)
    dot(26, 122, 9, '#ffdf81')
    for (const d of [-1, 1]) {
      box(d * 85 - 24, -14, 48, 70, 19, '#ace0e1', white, 8)
      line(d * 85, -15, d * 85, 55, white, 4)
      line(d * 85 - 26, 22, d * 85 + 23, 22, white, 4)
    }
  })
}
function garden(s) {
  const p = glide(s, 0, 6.72)
  sky()
  for (let i = 0; i < 8; i++)
    house(
      960 + (i - 3.5) * (319 + 19 * p),
      791 + 41 * cos(i),
      0.76 + 0.28 * random(i),
      i,
    )
  wave(869, 46, 0.006, cream, 0.85 * t)
  wave(959, 47, 0.008, '#ffaab1', 0.81 * t)
  for (let i = 0; i < 19; i++) {
    const x = 120 * i - 120 + 35 * sin(t * 0.63),
      y = 48 + 72 * cos(x * 0.008 + t * 0.9)
    mark(
      'M' + (x - 59) + ' ' + y + 'l118 0l-59 112Z',
      [pink, '#ffc874', mint, white][i % 4],
      cream,
      5,
    )
  }
  lace(960, 487, 492 + 27 * p, '#ffc0c9', -0.102 * t)
  ellipse(960, 889, 336, 29, '#bd5e5338')
  rico(
    936 + 19 * sin(t * 1.65),
    56 - 14 * p + 9 * cos(s * 2.7),
    0.527 + 0.016 * p,
    0.019 * sin(s * 2),
  )
  title('每天', 345, 382, 143, s - 0.71, -0.12)
  title('甜一點', 1541, 439, 141, s - 2.3, 0.098)
  floatSweet(0, 302, 751, 1.21, -0.12, 33.11)
  floatSweet(1, 1624, 739, 1.22, 0.12, 34.21)
  floatSweet(3, 509, 194, 0.86, 0.23, 33.3)
  floatSweet(2, 1425, 208, 0.84, -0.16, 34.43)
  spritz(s - 5.14, 1563, 413, 442)
}
function wish(s) {
  room(0)
  const p = open(s, 0, 1.63),
    z = glide(s, 1.5, 4.1)
  lace(661, 534, 679 - 0.12 * s, '#ec7c96', 0.09 * t)
  rico(
    580 + 35 * z + 9 * sin(t * 1.71),
    408 - 74 * p + 12 * sin(2 * s),
    1.98 - 0.57 * p + 0.19 * z,
    0.026 * cos(t * 1.9),
    553,
    187,
  )
  icing(951, 36)
  const x = 1381
  place(x, 476, -0.037, 0.96 + 0.04 * cos(s * 2.65), () => {
    mark(
      'M0 337C-168 240 -481 6 -405 -189C-350 -355 -136 -348 0 -229C148 -355 356 -361 412 -170C468 13 190 223 0 337Z',
      '#fd8399',
      white,
      29,
    )
    heart(0, -147, 1.06, 0, white, cream)
  })
  if (s < 1.64) title('今天也要', x, 463, 131, s - 0.16, -0.055)
  else title('幸福滿滿', x, 473, 159, s - 1.64, -0.062)
  bow(x + 17, 704, 1.18 * pop(s, 0.53), 0.09, cocoa)
  spritz(s - 2.22, x, 431, 551)
  floatSweet(3, 1759, 180, 0.92, 0.27, 40.18)
  floatSweet(4, 1733, 849, 1.09, -0.35, 40.36)
}
function milkWipe(d) {
  const k = 1 - glide(abs(d), 0.02, 0.64)
  const y = 1300 - 1620 * k
  for (let j = 0; j < 5; j++)
    wave(
      y + 187 * j,
      72,
      0.006,
      [cocoa, '#ffacc2', cream, '#ffc0b8', white][j],
      0.29 * j + 4 * k,
    )
  for (let i = 0; i < 15; i++)
    heart(
      34 + 137 * i,
      y + 448 + 80 * sin(i + 0.9 * t),
      0.43 + 0.19 * cos(i),
      0.42 * sin(i),
      i % 2 ? pink : '#d78255',
    )
}
function heartWipe(d) {
  const k = 1 - glide(abs(d), 0, 0.61)
  for (let i = 0; i < 4; i++)
    heart(
      960,
      520,
      (46 - i * 5) * k,
      d * 0.5,
      [white, pink, cream, '#ffb8bb'][i],
      white,
    )
}
export function paint(ctx, time, images, subtitles = true) {
  c = ctx
  t = time
  im = images
  c.lineJoin = 'round'
  c.lineCap = 'round'
  c.imageSmoothingQuality = 'high'
  const shots = [cuts[0], cuts[1], cuts[2], 25, cuts[3], 39.56]
  const i = shots.findLastIndex((a) => a <= t)
  ;[greeting, menu, craving, teaTime, garden, wish][i](t - shots[i])
  air(t, true)
  for (let j = 1; j < shots.length; j++) {
    const d = t - shots[j]
    if (abs(d) < 0.68) {
      if (j === 1 || j === 3) milkWipe(d)
      else heartWipe(d)
    }
  }
  if (subtitles) caption()
  if (t >= 43.53) {
    const u = glide(t, 43.53, 1.45)
    for (let i = 0; i < 18; i++)
      heart(
        30 + i * 115,
        1260 - 1600 * u + 114 * sin(i * 8 + t * 2),
        1.9 + sin(i * 0.65),
        0.37 * cos(i + t),
      )
    for (let i = 0; i < 4; i++)
      wave(
        1325 - 2060 * u + 116 * i,
        76,
        0.007,
        ['#ff7596', '#ffbec1', white, cream][i],
        t * 3 + i * 0.44,
      )
  }
}
