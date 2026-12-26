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
      text('月夢茫龍', -w / 2 + 123, -4, 36)
      text(cue.text, 122, -5, 48, night)
    },
    Math.min(k, (cue.end - t) * 16),
  )
}
const stills = new Map()
// Cloud banks and distant scenery are painted once per Remotion tab.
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
const ink = '#204476',
  night = '#204578',
  violet = '#337cb7',
  pearl = '#fff2bc',
  white = '#fffefe',
  gold = '#fbd47d',
  ice = '#aeeaff'
const mix = (a, b, q) => a + (b - a) * q
function fade(op, f) {
  place(0, 0, 0, 1, f, op)
}
function bounce(s, delay = 0, duration = 1.17) {
  const p = progress(s, delay, duration)
  return 1 - cos(8.61 * p) * (1 - p) ** 4.85
}
function oval(x, y, a, b, col, border, width = 1) {
  c.beginPath()
  c.ellipse(x, y, a, b, 0, 0, tau)
  if (border) {
    c.strokeStyle = border
    c.lineWidth = width
    c.stroke()
  }
  c.fillStyle = col
  c.fill()
}
function clip(path, f) {
  c.save()
  c.clip(path)
  f()
  c.restore()
}
function star(x, y, k, a = 0, fill = gold, edge = white) {
  place(x, y, a, k / 50, () => {
    mark(
      'M-6 -45Q0 -57 6 -45L18 -21L46 -17Q57 -15 49 -6L28 14L33 42Q35 55 23 48L0 35L-23 48Q-35 55 -33 42L-28 14L-49 -6Q-57 -15 -46 -17L-18 -21Z',
      fill,
      edge,
      4,
    )
    mark('M0 -41L0 6L-38 -10L-12 -15Z', '#fff5c994')
    mark('M-26 -9L-14 -12L-5 -31', null, white, 4)
  })
}
function clover(x, y, k, a = 0) {
  place(x, y, a, k, () => {
    mark('M0 0Q0 47 32 65', null, '#419d88', 7)
    for (let j = 0; j < 4; j++) {
      c.rotate(PI / 2)
      mark(
        'M0 -3 C-10 -7 -40 -23 -28 -46 Q-18 -61 0 -45 Q17 -61 28 -46 C40 -23 10 -7 0 -3',
        grad(0, -52, 0, 0, '#caf7ac', '#52c5a0', '#32acac'),
        '#f2fff5',
        3.3,
      )
      mark('M0 -6Q-26 -19 -23 -32Q-16 -18 0 -20Z', '#fffecaaf')
    }
    dot(0, 0, 5, pearl)
  })
}
function bow(x, y, k, angle = 0) {
  place(x, y, angle, k, () => {
    for (let side of [-1, 1]) {
      c.save()
      c.scale(side, 1)
      mark('M5 9Q11 62 57 93L57 57L91 48Q44 37 32 0Z', '#529fdb', white, 3)
      mark(
        'M5 -9Q89 -78 90 -24L90 26Q87 69 5 9Z',
        grad(0, -42, 9, 42, '#bcf8ff', '#5bb5f1', '#3b80cf'),
        white,
        4,
      )
      mark('M14 0Q67 -19 67 7Q54 20 14 0', '#2864b788')
      c.restore()
    }
    star(0, 0, 26, 0, gold, white)
  })
}
function bunny(x, y, k, a = 0) {
  place(x, y, a, k, () => {
    dot(51, 60, 22, white)
    oval(0, 49, 49, 54, '#e5f6ff', ink, 6)
    for (let side of [-1, 1]) {
      place(24 * side, -49, side * (0.28 + 0.05 * sin(t * 2)), 1, () => {
        oval(0, -33, 18, 57, white, ink, 6)
        oval(0, -31, 9, 43, '#ffb6c8')
      })
      oval(32 * side, 88, 22, 16, white, ink, 5)
    }
    oval(0, -8, 62, 57, white, ink, 6)
    for (let side of [-1, 1]) {
      oval(23 * side, -8, 6.8, 9, ink)
      dot(23 * side - 1, -11, 2, white)
      oval(38 * side, 8, 11, 6, '#ffb6c8')
    }
    mark('M-10 8Q-6 14 0 8Q6 14 10 8', null, ink, 2.4)
    dot(0, 4, 3, '#db7c9b')
    bow(0, 44, 0.33)
  })
}
function jewelStrings(x, y, k) {
  place(x, 0, 0.028 * sin(t * 1.4 + x), k, () => {
    for (let j = -1; j <= 1; j++) {
      const h = y + (1 - abs(j)) * 99 + j * 27
      line(j * 84, 0, j * 84, h, pearl, 1.5)
      for (let i = 0; i < 3; i++)
        diamond(j * 84, h - 39 - i * 39, 5, white, gold)
      star(j * 84, h, j ? 25 : 42, 0.21 * sin(t + j), j === -1 ? ice : gold)
    }
  })
}
function title(str, x, y, size, s, spacing = 1.14, bright = true) {
  const chars = [...str].map((ch, i) => ({
    ch,
    i,
    k: bounce(s, i * 0.138, 1.28),
  }))
  for (let layer = 0; layer < 3; layer++)
    for (const { i, ch, k } of chars) {
      const d = (i - (str.length - 1) / 2) * size * spacing
      place(
        x + d,
        y + (1 - k) * 43 + sin(t * 2.05 + i) * size * 0.028,
        0.023 * (1 - k),
        k,
        () => {
          if (layer === 0)
            text(ch, 0, size * 0.052, size, ink, '#193c76', size * 0.114)
          if (layer === 1)
            text(
              ch,
              0,
              0,
              size,
              '#75c8fb',
              bright ? '#6fadf4' : white,
              size * 0.089,
            )
          if (layer === 2)
            text(
              ch,
              0,
              0,
              size,
              grad(
                0,
                -size * 0.48,
                0,
                size * 0.5,
                ...(bright
                  ? [white, white, '#b2f5ff']
                  : ['#4daada', '#2968b0', '#163f81']),
              ),
              bright ? white : ink,
              1.4,
            )
        },
        glide(s, 0.138 * i, 0.47),
      )
    }
}
function rule(x, y, w, p = 1) {
  place(x, y, 0, p, () => {
    for (const d of [-1, 1]) {
      c.save()
      c.scale(d, 1)
      line(22, 0, w, 0, gold, 2.4)
      diamond(w, 0, 6, pearl)
      mark(
        'M13 1Q48 -34 87 -1Q42 -15 47 8Q55 18 65 5 M15 1Q65 39 141 1',
        null,
        gold,
        2.5,
      )
      c.restore()
    }
    star(0, 0, 18)
  })
}
// Layered cloud banks with a bright upper edge and blue shadow.
function clouds(depth, base, pan, opacity = 1) {
  const img = cache('cloud' + depth, 2680, 688, () => {
    for (let row = 0; row < 3; row++) {
      const col = [
        ['#f3fdff', '#a6ccff', '#6a90dc'],
        ['#fcfcff', '#c3eaff', '#77baf3'],
        ['#fffffb', '#ffdfde', '#b3cdfd'],
      ][depth]
      for (let i = 0; i < 32; i++) {
        const x = i * 89 + 54 * row
        const y =
          183 +
          73 * row +
          60 * sin(i * 0.54 + depth) +
          32 * random(i * row + depth)
        const r = 62 + random(i + row * 53 + depth * 32) * 75
        const fill = grad(x, y - r, x, y + r, ...col)
        dot(x, y, r, fill)
        ring(x, y, r - 1, '#fffaffaf', 3, PI * 1.18, 1.32)
        for (let m = 0; m < 4; m++) {
          const q = 2.93 + m * 0.25
          dot(x + cos(q) * r * 0.93, y + sin(q) * r * 0.869, r * 0.22, fill)
        }
      }
      rect(
        0,
        361 + row * 31,
        2680,
        330,
        grad(0, 362 + row * 31, 0, 475, '#daf5ff00', col[1]),
      )
    }
  })
  fade(opacity, () => c.drawImage(img, -380 + pan, base, 2680, 688))
}
function crescent(x, y, r, angle = -0.25) {
  glow(x, y, r * 1.64, '#9edffb78')
  place(x, y, angle, r / 150, () => {
    mark(
      'M43 -144A151 151 0 1 0 144 43A130 130 0 0 1 43 -144Z',
      grad(0, -138, 0, 151, white, '#fff8c8', '#ffda8f'),
      white,
      2.8,
    )
    ring(0, 0, 163, '#ffe6a9b0', 1.6, 0.68, 3.95)
    star(71, -47, 37, t * 0.14)
    sparkle(117, 8, 17, pearl)
  })
}
function stars(count = 180) {
  for (let j = 0; j < count; j++) {
    const x = 2120 * fract(random(j + 31) + t * 0.007) - 100
    const y = H * random(j + 101)
    const q = 0.57 + 0.43 * sin(t * (1.3 + random(j) * 1.7) + j * 24)
    if (j % 15 === 0) {
      glow(x, y, 32 * q, '#b6edffc0')
      sparkle(x, y, 15 * q, white)
    } else dot(x, y, (random(j) * 2.5 + 0.61) * q, j % 3 ? white : gold)
  }
}
function meteor(s, x, y, dx, dy) {
  const p = progress(s, 0, 1.52)
  if (p === 0 || p === 1) return
  const X = x + dx * p,
    Y = y + dy * p,
    k = sin(PI * p)
  line(
    X - dx * 0.45,
    Y - dy * 0.45,
    X,
    Y,
    grad(X - dx * 0.45, Y - dy * 0.45, X, Y, '#ddfaff00', '#b0eeff'),
    3 * k,
  )
  glow(X, Y, k * 53, '#fff7cfce')
  sparkle(X, Y, k * 14, white, 0.37)
}
function sky(pan = 0, dawn = 0) {
  rect(
    0,
    0,
    W,
    H,
    grad(0, 0, 350, H, '#171b58', '#204f9b', '#439ad5', '#a2dedf'),
  )
  glow(1349 + pan, 747, 830, '#9777f9a3')
  // Star river
  place(960 + pan * 0.54, 404, -0.31, 1, () => {
    c.scale(1, 0.23)
    glow(-120, 0, 1305, '#78b8ff70')
    for (let i = 0; i < 370; i++) {
      const x = random(3 * i) * 2430 - 1215,
        y = (random(3 * i + 1) - 0.5) * random(i + 22) * 1280
      oval(x, y, 1.7, 6, '#ffffff75')
    }
  })
  stars()
  if (dawn > 0) {
    fade(dawn, () => {
      rect(
        0,
        0,
        W,
        H,
        grad(0, 0, 0, 930, '#459ae8', '#98dbfe', '#ffe9ce', '#ffbfaf'),
      )
      const sun = 876 - dawn * 467
      glow(1240, sun, 830, '#fffacae8')
      place(1240, sun, t * 0.019, 1, () => {
        for (let i = 0; i < 22; i++) {
          c.rotate(tau / 22)
          mark('M0 0L-87 -1810H79Z', '#fffcd839')
        }
      })
      dot(1240, sun, 94, '#ffffec')
    })
  }
}
function sparkPath(s, x, y, dx, dy, amp) {
  const q = glide(s, 0, 2.15)
  if (q <= 0 || s >= 3.28) return
  fade(1 - glide(s, 1.72, 1.56), () => {
    for (let j = 0; j <= 97 * q; j++) {
      const u = j / 97,
        X = x + u * dx,
        Y = y + u * dy + amp * sin(u * tau)
      dot(X, Y, 2.6, pearl)
      const a = random(j + 37) * 12 + 2 * t
      const r = 56 * random(145 + j) * sin(PI * u)
      if (j % 9 === 0) sparkle(X + cos(a) * r, Y + sin(a) * r, 12, white, a)
      else dot(X + cos(a) * r, Y + sin(a) * r, 3, ice)
    }
    const X = x + q * dx,
      Y = y + q * dy + amp * sin(q * tau)
    glow(X, Y, 94, '#ffffbedd')
    star(X, Y, 29, t * 1.5)
  })
}
function floating() {
  for (let i = 0; i < 42; i++) {
    const x =
      (i % 2 ? W : 0) +
      (i % 2 ? -1 : 1) * (random(43 + i) * 119 + 42 * sin(t * 0.77 + i))
    const y = 1260 * fract(random(i + 11) - 0.073 * t) - 92
    if (i % 6 === 0) star(x, y, 17 + 14 * random(i), t * 0.67 + i)
    else
      sparkle(
        x,
        y,
        6 + 8 * random(i),
        i % 3 ? white : pearl,
        0.25 * cos(t * 1.3 + i),
      )
  }
}
function tower(x, y, k, flag) {
  place(x, y, 0, k, () => {
    rect(-61, -206, 122, 233, grad(-61, 0, 61, 0, '#adc8f8', white, '#b3caed'))
    for (let i = 0; i < 3; i++)
      for (let j = -1; j <= 1; j++)
        box(34 * j - 8, -174 + i * 63, 16, 35, 8, '#ffec9c', '#6385c9', 4)
    rect(-72, -217, 144, 22, '#6c97d4')
    mark(
      'M-83 -214Q-14 -315 0 -420Q16 -301 83 -214Z',
      grad(-83, 0, 83, 0, '#273685', '#658ff5', '#3152ac'),
      pearl,
      5,
    )
    line(0, -409, 0, -489, gold, 5)
    mark('M0 -485Q39 -504 91 -478Q74 -453 0 -441Z', flag)
    star(0, -410, 14)
  })
}
function castle(x, y, k) {
  const palace = cache('dream', 1160, 830, () => {
    c.translate(580, 746)
    for (let d of [-1, 1]) {
      tower(d * 307, -43, 0.71, '#f6b7cc')
      tower(d * 164, -79, 1.02, '#ffbfc0')
    }
    tower(0, -129, 1.18, '#e692b6')
    rect(-319, -116, 638, 170, '#d7ebff')
    for (let i = -12; i <= 12; i++) rect(25 * i - 8, -135, 17, 26, white)
    for (let i = -7; i <= 7; i++) box(40 * i - 8, -77, 16, 42, 8, gold, ink, 3)
    for (let d of [-1, 1]) {
      tower(306 * d, -2, 0.58, '#7fe3f1')
      tower(206 * d, 9, 0.82, '#fbaecc')
    }
    tower(0, 0, 1.07, '#fa99ad')
    box(-36, -114, 72, 137, 32, '#4262ac', '#adc7df', 5)
    oval(0, 49, 484, 57, '#aacdf7')
    oval(0, 36, 457, 41, '#dcf6ff')
    for (let i = -5; i <= 5; i++)
      dot(i * 79, 25, 39 + random(i) * 29, '#e7faff')
  })
  place(x, y, 0, k, () => c.drawImage(palace, -580, -746))
}
// Open spread in local coordinates. The page curl has a narrow fold,
// changing paper normals and a shadow that tracks the free edge.
const leaf = 'M0 -350 Q260 -445 796 -371 Q823 -367 823 -345V337Q430 270 0 370Z'
function binding() {
  for (let d of [-1, 1]) {
    c.save()
    c.scale(d, 1)
    place(0, 22, 0, 1.045, () => mark(leaf, '#24659b', '#143e7b', 16))
    place(0, 19, 0, 1.037, () => mark(leaf, null, gold, 5))
    for (let i = 5; i >= 1; i--)
      place(4 * i, 6 * i, 0, 1, () => mark(leaf, cream, '#dea976', 2.3))
    mark(
      leaf,
      grad(0, 0, 825, 0, '#c8b7a6', '#fff6db', '#fffefa', '#fff0cd'),
      '#fdfbcc',
      4,
    )
    mark('M30 -331Q332 -407 790 -337V300Q412 241 30 328Z', null, '#ce9257', 3)
    mark('M43 -321Q354 -392 778 -325V288Q411 227 43 314Z', null, '#ffcb6d', 2.7)
    c.restore()
  }
}
const cream = '#fffae9'
function turn(p) {
  if (p <= 0 || p >= 1) return
  const a = PI * p,
    w = 822 * cos(a),
    lift = sin(a)
  const x1 = 0.31 * w + 205 * lift,
    x2 = 0.79 * w + 127 * lift
  const y = -346 - 119 * lift
  const X = w + 72 * lift
  const upper =
    'M0 -350C' +
    x1 +
    ' ' +
    (-430 - 129 * lift) +
    ' ' +
    x2 +
    ' ' +
    (-405 - 165 * lift) +
    ' ' +
    w +
    ' ' +
    y
  const lower =
    'L' +
    X +
    ' ' +
    (336 - 47 * lift) +
    'C' +
    (x2 + 64 * lift) +
    ' ' +
    (289 - 86 * lift) +
    ' ' +
    x1 +
    ' ' +
    (279 - 83 * lift) +
    ' 0 370Z'
  const d = upper + lower
  place(43 * lift, 31 * lift, 0, 1, () => mark(d, '#3923524a'))
  mark(
    d,
    grad(
      -88 * lift,
      0,
      w + 106 * lift,
      115,
      '#d0c3b5',
      '#fff6da',
      '#fffffb',
      '#f8e4bb',
    ),
    '#fff1bf',
    3.5,
  )
  mark(upper, null, white, 6)
  place(11, 0, 0, 0.949, () => mark(d, null, '#edc997', 2))
}
function portrait(x, y, k, px = 512, py = 353, a = 0) {
  place(x, y, a, k, () => c.drawImage(im.yuemeng, -px, -py))
}
function pages(s) {
  sky(0)
  clouds(0, 495, 74 * sin(t * 0.29))
  const z = glide(s, 4.4, 5.6)
  place(
    960,
    506 + 6 * sin(t * 1.81),
    0.009 * sin(t * 1.21),
    1 + 0.027 * z,
    () => {
      binding()
      const x = -417
      bow(-730, -292, 0.76, -0.21)
      title('月夢茫龍', x, -243, 99, s + 0.2, 1.14, false)
      rule(x, -156, 285)
      for (let [i, [name, val]] of profile.entries()) {
        const k = open(s, 0.39 + i * 0.46, 0.86)
        place(
          x - 42 * (1 - k),
          -82 + i * 104,
          0,
          1,
          () => {
            const color = i % 2 ? '#7a75bf' : '#388fc3'
            box(-326, -31, 650, 68, 31, i % 2 ? '#efecfb' : '#def4ff')
            box(-313, -31, 182, 68, 30, color)
            star(-313, 0, 38, -0.12)
            text(name, -215, 0, 38)
            text(val, 89, 0, [52, 47, 36][i], ink)
          },
          k,
        )
      }
      // Illustrated bookmarks open one by one at the dialogue cues.
      for (const [i, start] of [1.15, 3.31, 5.59].entries()) {
        const q = bounce(s, start)
        place(
          x - 218 + i * 213,
          235 + 15 * (1 - q),
          0.02 * sin(t + i),
          q,
          () => {
            dot(0, 0, 72, '#ffcb70')
            dot(0, 0, 67, white)
            dot(0, 0, 62, ['#a2dbf8', '#ffd3e2', '#4366be'][i])
            if (i === 0) place(0, -4, 0, 0.056, () => binding())
            if (i === 1) bunny(0, 4, 0.46)
            if (i === 2) {
              star(-6, -6, 39, -0.12)
              sparkle(37, -27, 13, white)
              sparkle(-38, 15, 9)
            }
            box(-88, 32, 176, 48, 23, '#326fa6', white, 4)
            text(['童話故事', '小兔子', '星星'][i], 0, 52, 31)
          },
        )
      }
      const windowPath = new Path2D(
        'M48 -315Q341 -390 774 -320V286Q412 225 48 309Z',
      )
      clip(windowPath, () => {
        rect(
          0,
          -421,
          845,
          833,
          grad(0, -352, 0, 320, '#263478', '#489ad9', '#b4f3fc'),
        )
        for (let j = 0; j < 90; j++) {
          const X = 835 * random(j + 42),
            Y = random(j + 321) * 720 - 360
          if (j % 8) sparkle(X, Y, 2 + 4 * (1 + sin(j + t * 2)), white)
          else star(X, Y, 9, t * 0.34)
        }
        crescent(636, -182, 98)
        glow(369, -73, 340, '#affaffc5')
        portrait(
          399 + 27 * z,
          14 + 14 * sin(t * 1.13),
          0.914 - 0.09 * z,
          502,
          351,
          0.023 * sin(t * 1.4),
        )
      })
      mark(windowPath, null, gold, 5)
      mark('M618 -364V-224L655 -249L692 -224V-356Z', '#7bace0', white, 3)
      star(654, -302, 25)
      clover(642, 215, 0.73, 0.26)
      turn(glide(s, -0.61, 1.43))
      turn(glide(s, 9.13, 1.56))
    },
  )
}
function illustrations() {
  for (let side of [-1, 1]) {
    place(396 * side, -24, 0, 1, () => {
      ring(0, 0, 229, '#eab771', 7)
      ring(0, 0, 202, '#7cb5dd', 7)
      dot(0, 0, 188, grad(0, -188, 0, 188, '#3d61ac', '#8de5ff'))
      if (side < 0) bunny(0, 14, 1.32, -0.11)
      else castle(0, 90, 0.33)
      for (let i = 0; i < 6; i++)
        star(
          275 * cos((i * PI) / 3),
          258 * sin((i * PI) / 3),
          22,
          0.24,
          gold,
          ink,
        )
    })
  }
}
function introduction(s) {
  const pull = glide(s, 0.05, 2.87),
    push = glide(s, 4.42, 3.66)
  sky(99 * pull)
  const x = 1041 + 322 * pull - 31 * push
  clouds(0, 484, 177 * pull)
  jewelStrings(153, 131, 0.96)
  jewelStrings(1745, 114, 0.86)
  meteor(s - 0.33, 884, 16, -579, 405)
  glow(x, 414, 603, '#b4f8ffb3')
  ring(x, 458, 454, '#f8edc173', 2)
  ring(x, 458, 468, '#b3f6ff75', 2)
  for (let i = 0; i < 20; i++) {
    const a = (i * tau) / 20 + 0.076 * t
    diamond(x + 460 * cos(a), 458 + 460 * sin(a), i % 5 ? 5 : 13, pearl, gold)
  }
  for (let i = 0; i < 23; i++) {
    const p = fract(t * 0.32 + i * 0.52)
    sparkle(
      510 + sin(i * 3.18 + p * 2) * (230 + 120 * p),
      734 - 440 * p,
      12 * sin(PI * p),
      pearl,
      i + p * 3,
    )
  }
  portrait(
    x,
    497 - 117 * pull + 24 * push + 11 * sin(s * 1.52),
    1.31 - 0.37 * pull + 0.079 * push,
    502,
    353,
    0.012 * sin(s),
  )
  crescent(538, 224, 130 + 6 * cos(t * 1.72))
  clouds(1, 820, -130 * push + 85 * sin(t * 0.35))
  title('月夢茫龍', 533, 482, 173, s - 1.99, 1.159)
  rule(531, 630, 341, open(s, 2.28, 1.27))
  sparkPath(s - 1.09, 563, 787, 207, -591, 75)
  const p = glide(s, 6.91, 1.22)
  place(
    511 + 449 * p,
    793 + 11 * sin(t * 1.6) - 287 * p,
    -0.051 * (1 - p),
    mix(0.284, 1, p),
    () => {
      c.scale(1, 0.58 + 0.42 * p)
      binding()
      illustrations()
      turn(glide(s, 0.01, 1.57))
      turn(glide(s, 1.87, 1.51))
      turn(glide(s, 4.71, 1.87))
    },
  )
}
function dreams(s) {
  const z = glide(s, 0, 5.83)
  const q = glide(s, 0.13, 2.75)
  sky(195 - 400 * z)
  meteor(s - 0.76, 1431, -46, -663, 427)
  crescent(1583 - 147 * z, 226, 153)
  clouds(0, 579, -159 * z)
  const float = 13 * sin(s * 1.71)
  castle(1513 - 206 * z, 727 + float, 0.19 + 0.355 * open(s, 0.36, 3.41))
  clouds(1, 681, -329 * z)
  const x = 399 + 73 * z,
    scale = 1.28 - 0.24 * q
  const y = 259 + 141 * q + 8 * sin(t * 1.51)
  // Anchor a wisp at the actual bracelet (789,710) while the camera pulls out.
  portrait(x, y, scale)
  const u = x + (789 - 512) * scale,
    v = y + (710 - 353) * scale
  ring(u, v, 71 + 13 * sin(t * 2.9), '#f3ffb1b8', 2)
  sparkle(u + 27, v - 12, 16 + 6 * sin(t * 4), pearl)
  for (let j = 0; j < 8; j++) {
    const a = progress(s, 0.37 + j * 0.28, 3.51)
    if (a > 0 && a < 1) {
      const h = sin(PI * a)
      clover(
        mix(u, 1601 - 34 * j, a),
        mix(v, 213 + 39 * j, a) - h * (126 + 63 * cos(j)),
        h * (0.35 + 0.43 * random(j)),
        a * 4 + j,
      )
    }
  }
  sparkPath(s - 1.23, u, v, 607, -511, 107)
  title('夢想與奇蹟', 1376, 783, 103, s - 3.23, 1.12)
  jewelStrings(1796, 142, 0.74)
}
function constellation(x, y, s) {
  const points = [
    [-94, 49],
    [-159, -77],
    [-243, -212],
    [-146, -191],
    [-65, -90],
    [34, -98],
    [52, -230],
    [128, -275],
    [113, -111],
    [155, -20],
    [118, 66],
    [21, 107],
    [-94, 49],
  ]
  place(
    x,
    y,
    -0.13 + 0.03 * sin(t * 0.8),
    1,
    () => {
      for (let i = 1; i < points.length; i++) {
        const [x1, y1] = points[i - 1],
          [x2, y2] = points[i]
        const k = glide(s, (i - 1) * 0.107, 0.24)
        line(x1, y1, mix(x1, x2, k), mix(y1, y2, k), '#ffebb9cc', 2.4)
        if (k > 0) {
          glow(x1, y1, 27 * k, '#ffe3a1b5')
          sparkle(x1, y1, k * (11 + 4 * sin(i + t * 3)), white)
        }
      }
      for (const d of [-1, 1]) oval(d * 59, -12, 8, 12, '#fffdee')
      mark('M-12 14Q-6 26 0 17Q7 26 14 14', null, pearl, 3)
    },
    glide(s, 0, 0.45),
  )
}
function beyond(s) {
  const q = glide(s, 0, 6.9)
  sky(-207 + 319 * q)
  clouds(0, 516, 310 * q - 90)
  crescent(211 + 16 * q, 244 - 25 * q, 128)
  constellation(633 + 24 * q, 411 + 8 * sin(s), s + 0.12)
  meteor(s - 2.18, 964, -30, -491, 451)
  glow(1368, 451, 632, '#85deffba')
  portrait(
    1411 - 105 * q,
    471 - 99 * q + 9 * cos(s * 1.7),
    1.21 - 0.235 * q,
    511,
    353,
    -0.023 + 0.035 * q,
  )
  clouds(1, 829, -301 + 327 * q)
  title('星空的另一端', 540, 661, 110, s - 1.19, 1.12)
  rule(550, 817, 313, open(s, 1.71, 1.35))
  jewelStrings(1759, 181, 0.91)
}
function ending(s) {
  const q = glide(s, 0, 7.15),
    z = glide(s, 6.89, 2.77),
    sun = glide(s, 0.94, 9.25)
  sky(0, sun)
  fade(1 - sun, () => crescent(548, 247 + 84 * sun, 142))
  castle(1555 + 114 * q + 391 * z, 538 + 43 * q + 80 * z, 0.456 + 0.079 * q)
  clouds(0, 459, -162 * q, 1 - sun)
  clouds(2, 475, -158 * q, sun)
  const x = 951 - 419 * z
  glow(x, 525, 589, '#e3fdff9a')
  for (let d of [-1, 1]) {
    const u = 960 + d * (529 + 124 * q)
    const h = 716 - 49 * sin(t + d)
    place(
      u,
      h,
      0.023 * sin(t * 2),
      1,
      () => {
        oval(0, 115, 142, 37, '#f6fffe')
        bunny(
          0,
          4 - 26 * Math.pow(0.5 + 0.5 * cos(s * 2.55 + d), 5),
          1.12,
          0.06 * sin(t * 2 + d),
        )
      },
      1 - z,
    )
  }
  clouds(1, 739, 201 * q)
  oval(960, 890, 384, 39, '#ffffffac')
  const k = 0.539 + 0.018 * q + 0.411 * z
  portrait(
    x,
    52 - 21 * q + 9 * cos(t * 1.6) + 353 * k,
    z * 0.023 + k,
    512,
    353,
    0.008 * sin(t * 1.72),
  )
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4 + t * 0.4
    const X = 960 + 763 * cos(a),
      Y = 303 + 212 * sin(a)
    clover(
      X,
      Y,
      (1 - z) * (0.51 + 0.17 * sin(t + i)) * glide(abs(X - 960), 192, 177),
      t * 0.63 + i,
    )
  }
  if (s < 7.45) {
    fade(1 - glide(s, 6.21, 1.11), () => {
      title('小小的', 355, 407, 110, s - 2.59)
      title('幸福', 1541, 393, 141, s - 3.29)
    })
  } else {
    title('一起出發吧', 1350, 495, 138, s - 7.61, 1.117, false)
    rule(1356, 634, 346, open(s, 7.84, 1.08))
    bow(1351, 293, 0.97 * bounce(s, 7.72), -0.071)
    sparkPath(s - 8.63, 968, 642, 773, 8, 16)
    clover(1590, 807, 0.91 * bounce(s, 8.51), 0.07 * t)
  }
}
function starlight(d, blue) {
  if (abs(d) > 0.78) return
  const p = 1 - glide(abs(d), 0.016, 0.555)
  fade(p, () =>
    rect(0, 0, W, H, grad(0, 0, W, H, white, blue ? ice : pearl, white)),
  )
  const r = 1360 * p * p
  glow(960, 514, r, '#fff9cced')
  for (let i = 0; i < 34; i++) {
    const a = (i * tau) / 34 + 0.26 * d,
      dist = 1550 * (1 - p) * (0.5 + 0.75 * random(i))
    sparkle(
      960 + dist * cos(a),
      508 + dist * sin(a),
      p * (39 + 56 * random(i + 201)),
      white,
      a,
    )
  }
}
export function paint(ctx, time, images, subtitles = true) {
  c = ctx
  t = time
  im = images
  c.lineJoin = 'round'
  c.lineCap = 'round'
  c.imageSmoothingQuality = 'high'
  const starts = [cuts[0], cuts[1], cuts[2], 25.1, cuts[3]]
  const i = starts.findLastIndex((a) => a <= t)
  ;[introduction, pages, dreams, beyond, ending][i](t - starts[i])
  floating()
  for (let j = 1; j < starts.length; j++) starlight(t - starts[j], j !== 1)
  if (subtitles) caption()
  if (t > 43.47) {
    const k = glide(t, 43.47, 1.42)
    glow(1301, 416, k * 1811, '#fff9cfdf')
    fade(k, () => rect(0, 0, W, H, '#fffdf6'))
  }
}
