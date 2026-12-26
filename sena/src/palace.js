import { cuts, cues, profile } from './timeline.js'
const { PI, sin, cos, abs } = Math,
  tau = PI * 2,
  W = 1920,
  H = 1080
const pearl = '#fffaf0',
  gold = '#f6d992',
  ink = '#381648',
  plum = '#6b3488',
  bronze = '#b47c41'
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
const gild = (r = 200) =>
  grad(-r, -r, r, r, '#bc7737', '#fff5b4', '#d59547', '#fff6c6', '#bc7737')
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
  night = '#493283',
  violet = '#8753dd'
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
function floral(x, y, r, a = 0, col = gold, fill = null) {
  place(x, y, a, r / 50, () => {
    for (let i = 0; i < 5; i++) {
      mark('M0 0 Q-33 -33 -6 -51 L0 -44 L6 -51 Q33 -33 0 0Z', fill, col, 1.65)
      line(0, 0, 0, -24, col, 1.2)
      dot(0, -24, 2, col)
      c.rotate(tau / 5)
    }
    dot(0, 0, 6, col)
  })
}
function fox(x, y, k, col, bg) {
  place(x, y, 0, k, () => {
    mark(
      'M-53 -3 Q-69 -57 -56 -74 L-16 -43 Q0 -49 16 -43 L56 -74 Q69 -57 53 -3 L65 9 Q53 27 0 53 Q-53 27 -65 9Z',
      bg,
      col,
      4,
    )
    for (let i = 0; i < 2; i++) {
      c.scale(-1, 1)
      mark('M28 -32 L51 -58 L46 -19Z M10 12 Q25 11 43 -2 Q36 18 10 12', col)
      mark('M24 -8 Q36 -20 42 -16', null, col, 3)
    }
    diamond(0, -19, 7, col)
    mark('M-6 23 Q0 19 6 23 L0 29Z', col)
  })
}
// A repeated shippo circle lattice painted once per browser context.
let tile
function brocade(x, y, w, h, alpha) {
  if (!tile) {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 120
    const ctx = canvas.getContext('2d')
    ctx.strokeStyle = '#ffeab0'
    ctx.lineWidth = 1.7
    for (const [X, Y] of [
      [0, 0],
      [0, 120],
      [120, 120],
      [120, 0],
      [60, 60],
    ]) {
      ctx.beginPath()
      ctx.arc(X, Y, 60, 0, tau)
      ctx.stroke()
    }
    tile = c.createPattern(canvas, 'repeat')
  }
  place(x, y, 0, 1, () => rect(0, 0, w, h, tile), alpha)
}
function beads(x, top, length, r, angle) {
  place(x, top, angle, r, () => {
    line(0, -100, 0, length, gold, 2)
    for (let i = 0; i < 4; i++)
      dot(0, length - 23 - i * 24, 4 + (i % 2) * 3, i % 2 ? pearl : gold)
    diamond(0, length, 19, gild(22), pearl)
    diamond(0, length, 12, plum)
    dot(0, length + 34, 9, gold)
    for (let i = -4; i <= 4; i++)
      line(
        i,
        length + 44,
        i * 4,
        length + 139 - abs(i * 2),
        i % 2 ? '#dbadef' : '#9154b0',
        3.6,
      )
  })
}
function garland(x, y, r, s) {
  place(x, y, s * 0.075, 1, () => {
    const p = glide(s, 0, 1.35)
    for (let i = 0; i < 4; i++) {
      c.rotate(PI / 2)
      ring(0, 0, r, gold, 2, 0, (p * PI) / 2)
      ring(0, 0, r - 10, '#fff9cdaa', 1, 0, (p * PI) / 2)
      if (p > 0) diamond(r, 0, 9 * p, gold)
      if (p < 1)
        sparkle(r * cos((p * PI) / 2), r * sin((p * PI) / 2), 26 * sin(p * PI))
    }
  })
  place(x, y, -s * 0.048, open(s, 0.18, 1.2), () => {
    for (let i = 0; i < 24; i++) {
      c.rotate(tau / 24)
      mark('M-28 ' + (-r + 1) + ' q19 1 28 -18 q9 19 28 18', null, gold, 1.6)
      if (i % 3 === 0) floral(0, -r - 21, 15, 0, gold, plum)
    }
  })
}
function border() {
  const col = '#ffe8aaee'
  for (let i of [-1, 1])
    for (let j of [-1, 1])
      place(960, 540, 0, 1, () => {
        c.scale(i, j)
        mark(
          'M0 505H838 Q838 451 926 444V0 M0 514H852 Q852 463 936 455V0',
          null,
          col,
          1.9,
        )
        mark(
          'M831 474Q855 478 869 445Q836 445 831 474 M872 484Q880 450 909 459Q907 479 872 484',
          null,
          col,
          2,
        )
        floral(902, 488, 24, 0.1 * t, col, '#623072')
      })
}
function dust(s) {
  for (let i = 0; i < 103; i++) {
    const x = 1920 * random(i + 1) + 35 * sin(i + t * 0.55),
      y =
        1160 * fract(random(i + 304) - t * (0.018 + 0.016 * random(i + 65))) -
        40
    if (
      (t >= 12 && t < 23 && x > 912 && x < 1820) ||
      (t < 4 && abs(x - 960) < 420)
    )
      continue
    const k = 0.54 + 0.46 * sin(2.4 * t + i * 4)
    if (i % 6) dot(x, y, (1.3 + (i % 4)) * k, i % 3 ? '#fffce7bd' : gold)
    else
      sparkle(x, y, (8 + (i % 17)) * k, i % 2 ? pearl : gold, 0.22 * sin(s + i))
  }
}
function petals(time, count, depth, burst = 0) {
  const leaf = new Path2D(
    'M-20 -2 C-11 -19 10 -14 21 -5 L14 -1 L20 4 Q-1 19 -20 -2Z',
  )
  for (let i = 0; i < count; i++) {
    let seed = i + 124 * depth,
      drift = random(seed + 401)
    let x =
      2450 *
        fract(
          random(seed + 9) + time * (0.022 + drift * 0.023) + 0.18 * burst,
        ) -
      245 +
      65 * sin(time + seed)
    let y =
      1280 *
        fract(
          random(seed + 811) + time * (0.045 + drift * 0.06) + 0.24 * burst,
        ) -
      100 +
      30 * cos(seed + time * 1.35)
    const k = (0.35 + 0.8 * random(seed + 80)) * depth
    if (depth > 1 && x > 330 && x < 1600 && y < 910 && !burst) continue
    place(
      x,
      y,
      seed + time * (0.9 + drift) + burst * 3,
      k,
      () => {
        c.scale(1, 0.17 + 0.83 * abs(sin(seed + time * 1.51)))
        mark(
          leaf,
          [pearl, '#f7dcff', '#c194e9', '#fff0fa'][i % 4],
          '#fff7',
          0.8,
        )
        mark('M-20 -2 Q-2 1 14 -1 Q-6 6 -20 -2', '#9940be42')
      },
      0.94,
    )
  }
}
function scene(id, x, y, z) {
  const img = im[id],
    w = Math.max(W, (H * img.width) / img.height) * z,
    h = (w * img.height) / img.width
  c.drawImage(img, x - w / 2, y - h / 2, w, h)
}
function princess(x, y, h) {
  const w = (h * im.sena.width) / im.sena.height
  c.drawImage(im.sena, x - w / 2, y, w, h)
}
// Keep the FoxClub three-pass lettering and staggered spring, using the palace palette.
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
            text(ch, 0, size * 0.069, size, night, '#573197', size * 0.222)
          else if (layer === 1) text(ch, 0, 0, size, white, white, size * 0.194)
          else {
            const fill = grad(
              0,
              -size * 0.44,
              0,
              size * 0.45,
              ...[
                ['#c598fa', '#9057df', '#6437c2'],
                ['#a49cff', '#7260de', '#5537a8'],
                ['#f4aff0', '#cd6fdb', '#9746bd'],
              ][i % 3],
            )
            text(ch, 0, 0, size, fill, fill, size * 0.014)
          }
        })
      }
    }
  })
}
function rule(x, y, w, p, col = gold) {
  const len = w * p
  for (const a of [-1, 1]) {
    line(x + 20 * a, y, x + len * a, y, col, 2)
    diamond(x + len * a, y, 6 * p, col)
  }
  diamond(x, y, 9 * p, col)
}
// The palace moon gate looks out over the castle before the screens open.
function moonGate(s) {
  const push = glide(s, 0, 4.2),
    zoom = 1.01 + 0.18 * push
  const x = 960,
    y = 540 - 46 * zoom,
    r = 390 * zoom
  scene('hall', x, 540, zoom)
  rect(0, 0, W, H, '#42206159')
  c.save()
  c.beginPath()
  c.arc(x, y, r, 0, tau)
  c.clip()
  const img = im.castle
  const w = r * 3.66,
    h = (w * img.height) / img.width
  c.drawImage(img, x - w * (0.665 + 0.055 * push), y - h * 0.49, w, h)
  glow(x, y, 760 * (1 - glide(s, 0, 1.4)) + 1, '#fff8efe6')
  c.restore()
  ring(x, y, r, gold, 7)
  garland(x, y, r + 13, s)
  for (const side of [-1, 1]) {
    beads(
      x + side * (725 + 113 * push),
      0,
      294,
      1.13,
      0.035 * sin(1.75 * s + side),
    )
    beads(
      x + side * (665 + 113 * push),
      0,
      155,
      0.81,
      0.046 * sin(1.68 * s + side),
    )
    for (let i = 0; i < 32; i++) {
      const p = progress(s, 0.42 + i * 0.016, 2.58)
      const X = x + side * (1060 - 1060 * p)
      const Y = y + 211 * cos(PI * 1.55 * p) + side * 80 * sin(PI * 2 * p)
      const k = (1 - i / 32) * sin(PI * p)
      if (!i) glow(X, Y, 145 * k + 1, '#ffda9edb')
      sparkle(X, Y, (i ? 9 : 39) * k, i % 2 ? pearl : gold)
    }
  }
  petals(s, 42, 0.88)
  glow(x, y, 1 + 520 * glide(s, 2.84, 0.96), '#fff1daed')
}
function arrival(s) {
  const p = glide(s, 0, 2.25),
    q = glide(s, 4.25, 3.9)
  scene('castle', 870 + 80 * p, 585, 1.14 - 0.03 * p + 0.045 * q)
  rect(0, 0, W, H, grad(0, 0, W, 0, '#30144535', '#40226347', '#40144486'))
  glow(1430, 505, 646, '#f7c4ffb3')
  garland(1400, 524, 484, s)
  petals(t, 42, 0.81)
  const h = 2330 - 697 * p + 300 * q
  princess(
    1400 + 120 * (1 - p) - 56 * q,
    74 - (h - 1630) * 0.19 + 7 * sin(t * 1.8),
    h,
  )
  // The curtains part in opposite directions.
  for (let i of [-1, 1]) {
    const edge = 960 + i * (1000 * p)
    const x = i < 0 ? edge - 1000 : edge
    place(
      x,
      0,
      0,
      1,
      () => {
        rect(
          0,
          0,
          1000,
          H,
          grad(0, 0, 1000, 0, '#391948', '#633276', '#401951'),
        )
        brocade(0, 0, 1000, H, 0.22)
        for (let n of [10, 22, 978, 990]) line(n, 0, n, H, gold, 3)
      },
      1 - glide(s, 1.2, 1.3),
    )
  }
  place(
    540,
    534 + 8 * cos(s * 1.31),
    0,
    1,
    () => {
      glow(0, 0, 540, '#2b0a55dd')
      fox(0, -254, open(s, 1.1, 1), gold, '#51266a')
      rule(0, -167, 344, open(s, 1.24, 1.1))
      reveal(s - 1.43, '瀨奈白狸', 0, -34, 174, 184)
      rule(0, 101, 344, open(s, 2.06, 1))
      reveal(s - 3.7, '貍宴城公主', 0, 171, 54, 69)
    },
    glide(s, 0.92, 1),
  )
  beads(119, -14, 238, 1, 0.032 * sin(s * 2))
  beads(1775, -10, 218, 0.91, 0.032 * cos(s * 2))
}
function scroll(s) {
  scene('hall', 978 + 53 * sin(0.48 * s), 540, 1.19 - 0.12 * glide(s, 0, 11))
  rect(0, 0, W, H, '#57348455')
  glow(478, 452, 684, '#e9b6ffbf')
  garland(485, 500, 423, s)
  petals(t, 37, 0.78)
  const z = glide(s, 3.35, 5.3)
  princess(
    476 + 19 * sin(0.62 * s),
    56 + 7 * sin(t * 1.55) - 33 * z,
    952 + 612 * z,
  )
  const r = 445 * open(s, 0, 1.47)
  place(1363, 478 + 5 * sin(s * 1.44), 0, 1, () => {
    c.save()
    c.beginPath()
    c.rect(-r, -432, 2 * r, 864)
    c.clip()
    rect(
      -445,
      -432,
      890,
      864,
      grad(
        -445,
        0,
        445,
        0,
        '#ead7f7',
        '#fffdf8',
        '#fff7ee',
        '#fffdf8',
        '#ead7f7',
      ),
    )
    for (let i of [-1, 1]) {
      rect(-445, i * 389 - 44, 890, 88, grad(0, -432, 0, 432, plum, ink, plum))
      brocade(-445, i * 389 - 44, 890, 88, 0.3)
      line(-445, 345 * i, 445, 345 * i, bronze, 6)
      line(-445, 338 * i, 445, 338 * i, gold, 3)
      for (let j of [-1, 1]) floral(369 * j, 296 * i, 56, t * 0.13, '#bc8c4b9d')
      floral(0, i * 387, 28, t * 0.09, gold)
      for (let j = 1; j <= 3; j++)
        for (let a of [-1, 1]) diamond(a * (29 + 31 * j), 387 * i, 7 - j, gold)
    }
    for (let i = 0; i < 3; i++) ring(0, -10, 292 + 7 * i, '#8944a01a', 1.5)
    fox(0, -274, 0.6, bronze, '#fffaf3')
    reveal(s - 0.43, '瀨奈白狸', 0, -187, 80, 85)
    rule(0, -120, 340, open(s, 0.58, 1), bronze)
    profile.forEach(([key, value], i) => {
      const q = pop(s, 1.06 + i * 1.23, 0.81)
      place(
        (1 - q) * 340,
        -67 + 86 * i,
        0,
        1,
        () => {
          box(-342, -36, 684, 72, 36, '#ffffffef', '#d5b8fd', 4)
          box(-335, -30, 220, 60, 30, i % 2 ? '#796acb' : violet)
          text(key, -225, 0, 38)
          text(value, 86, -1, 48, night)
          if (i === 4) {
            dot(259, 0, 13, white)
            ring(259, 0, 13, bronze, 2)
            dot(294, 0, 13, violet)
          } else sparkle(288, 0, 14, gold)
        },
        q,
      )
    })
    c.restore()
    for (let a of [-1, 1]) {
      place(a * r, 0, 0, 1, () => {
        rect(
          -21,
          -444,
          42,
          888,
          grad(-21, 0, 21, 0, ink, '#bb8ac2', '#5c2b77', ink),
        )
        for (let i of [-1, 1]) {
          rect(-24, 432 * i - 18, 48, 36, gild(431))
          diamond(0, 455 * i, 12, gold)
        }
      })
    }
  })
}
function detail(s) {
  // The portrait is panned under a circular aperture. All scales are uniform.
  const shot = s < 3.12 ? 0 : s < 6.23 ? 1 : s < 9.04 ? 2 : 3
  const age = s - [0, 3.12, 6.23, 9.04][shot],
    f = glide(age, -0.45, 4)
  scene('castle', 1010 - 12 * s, 587, 1.17 - 0.008 * s)
  rect(0, 0, W, H, grad(0, 0, 0, H, '#18072e35', '#31103a70', '#16063380'))
  petals(t, 34, 0.77)
  if (shot === 3) {
    princess(510 + 38 * f, 31 + 17 * f, 1690 - 185 * f)
    glow(1371, 559, 515, '#391045b0')
    rule(1373, 471, 351, open(age, 0, 0.91))
    reveal(age - 0.11, '貍宴城公主', 1373, 583, 111, 132)
    rule(1373, 687, 351, open(age, 0.25, 1.15))
    fox(1373, 372, 0.83 * open(age, 0.2, 0.8), gold, plum)
  } else {
    const side = shot === 1 ? -1 : 1,
      X = 960 - side * 407,
      Y = 487
    const ix = 960 + side * 413
    const h = [2680, 2250, 1810][shot] + 315 * f
    const focus = [
      [0.49, 0.117 + 0.037 * f],
      [0.51, 0.39 + 0.058 * f],
      [0.731 - 0.045 * f, 0.683 + 0.03 * f],
    ][shot]
    glow(ix, 510, 513, '#36134fc1')
    place(X, Y, 0, 1, () => {
      dot(0, 0, 421, grad(0, -421, 0, 421, '#b684d5', '#e7bcea', '#9c72c5'))
      c.save()
      c.beginPath()
      c.arc(0, 0, 420, 0, tau)
      c.clip()
      princess(((0.5 - focus[0]) * h * 2) / 3, -focus[1] * h, h)
      c.restore()
      ring(0, 0, 420, gold, 6)
      garland(0, 0, 434, age + 1)
    })
    const caption = ['白狐耳・異色瞳', '紫衣・金鈴', '白狐尾'][shot]
    place(ix, 492, 0, 1, () => {
      floral(0, -169, 54, 0.26 * t, gold)
      rule(0, -80, 324, open(age, 0, 0.85))
      reveal(
        age - 0.02,
        caption,
        0,
        12,
        shot === 0 ? 82 : 106,
        shot === 0 ? 97 : 121,
      )
      rule(0, 115, 324, open(age, 0.22, 0.92))
      if (shot === 0) {
        for (const a of [-1, 1]) {
          const gem = a === -1 ? '#ffb437' : '#c46afd'
          glow(53 * a, 187, 66, gem + '99')
          diamond(53 * a, 187, 17, gem, gold)
          sparkle(53 * a - 5, 178, 8)
        }
      } else fox(0, 203, 0.61, gold, ink)
    })
  }
  for (const d of [3.12, 6.23, 9.04]) {
    const v = progress(s, d - 0.4, 0.8)
    if (v > 0 && v < 1)
      place(
        960,
        540,
        -0.33,
        1,
        () => {
          const pos = (v - 0.5) * 5200
          rect(
            pos - 962,
            -1000,
            1924,
            2000,
            grad(
              pos - 962,
              0,
              pos + 962,
              0,
              '#fff8ef00',
              '#f5d4ffcc',
              pearl,
              '#d59cffaa',
              '#fff8ef00',
            ),
          )
          line(pos, -1000, pos, 1000, gold, 4)
        },
        sin(PI * v),
      )
    if (abs(s - d) < 0.3)
      rect(
        0,
        0,
        W,
        H,
        'rgba(255,250,244,' + (1 - glide(abs(s - d), 0, 0.3)) + ')',
      )
  }
}
function ending(s) {
  const q = glide(s, 0, 4)
  scene('hall', 960, 540, 1.18 - 0.164 * q)
  rect(0, 0, W, H, '#7f469833')
  glow(960, 425, 642, '#fffaf4dc')
  garland(960, 526, 454, s)
  petals(t, 60, 0.78)
  const h = 1200 - 362 * glide(s, 0, 2.46) + 122 * glide(s, 4.78, 2.57),
    y = 56 + 6 * sin(s)
  place(
    960,
    y + h - 4,
    0,
    1,
    () => {
      c.scale(1, 0.075)
      dot(0, 0, 297, '#57295c82')
    },
    q,
  )
  princess(960, y, h)
  for (let a of [-1, 1]) {
    beads(960 + 830 * a, 0, 275, 0.98, 0.033 * sin(s * 1.76 + a))
    beads(960 + 759 * a, 0, 148, 0.74, 0.036 * cos(s * 1.76 + a))
    const str = a > 0 ? '瀨奈白狸' : '貍宴城公主'
    const size = a > 0 ? 88 : 59
    place(
      960 + 580 * a,
      478,
      0,
      1,
      () => {
        const len = 293 * open(s, 0.47, 1.3)
        rect(
          -79,
          -len,
          158,
          2 * len,
          grad(-79, 0, 79, 0, '#441447ee', '#67397af7', '#451848f2'),
        )
        for (let j of [-1, 1]) {
          line(j * 70, -len, j * 70, len, gold, 2)
          diamond(0, len * j, 19, plum, gold)
          floral(0, (len + 39) * j, 23, 0.1 * t, gold, plum)
        }
        reveal(s - 1.18, str, 0, 0, size, size + 20, true)
      },
      open(s, 0.47, 0.83),
    )
  }
  if (s > 5.28) {
    const k = glide(s, 5.28, 4.36)
    petals(t, Math.floor(k * 150), 1.7, k)
    for (let i = 0; i < 10; i++)
      place(960, 540, (i * tau) / 10 + t * 0.18, 1, () => {
        const r = 1640 - 1790 * k
        place(0, -r, 0.3 * k, 1, () => {
          floral(0, 0, 503, 0.04 * t, '#e9c08c', i % 2 ? '#f6eafa' : '#fffaf2')
          floral(0, 0, 452, 0.04 * t, '#cea5db')
        })
      })
    place(
      0,
      0,
      0,
      1,
      () => {
        rect(0, 0, W, H, '#fff8f5')
        brocade(0, 0, W, H, 0.49)
        floral(960, 540, 105, t * 0.11, bronze)
      },
      glide(s, 7.7, 1.53),
    )
    rect(0, 0, W, H, 'rgba(255,253,250,' + glide(s, 9.03, 0.78) + ')')
  }
}
function caption() {
  const cue = cues.find((a) => t >= a.start && t < a.end)
  if (!cue) return
  const k = 1 - (1 - progress(t, cue.start, 0.16)) ** 4
  // A little extra space for the four-character speaker name.
  const w = cue.text.length * 49 + 277
  place(
    960,
    971 + 24 * (1 - k),
    0,
    1,
    () => {
      box(-w / 2, -49, w, 105, 54, '#47267870')
      box(-w / 2, -51, w, 98, 49, '#fffffffa', violet, 6)
      box(-w / 2 + 11, -40, 191, 76, 38, violet)
      text('瀨奈白狸', -w / 2 + 106, -4, 36)
      text(cue.text, 105, -5, 48, night)
    },
    Math.min(k, (cue.end - t) * 16),
  )
}
function transition(d, i) {
  if (abs(d) > 0.8) return
  const p = 1 - glide(abs(d), 0.055, 0.72)
  if (i % 2) {
    for (let a of [-1, 1]) {
      const x = 960 + a * (1 - p) * 965
      place(x, 0, 0, 1, () => {
        c.scale(a, 1)
        rect(0, 0, 970, H, grad(0, 0, 970, 0, ink, '#784990', ink))
        brocade(0, 0, 970, H, 0.24)
        for (const x of [6, 25, 51]) line(x, 0, x, H, gold, x === 25 ? 6 : 1.6)
      })
    }
    place(960, 540, 0, p, () => {
      dot(0, 0, 170, ink)
      ring(0, 0, 163, gold, 4)
      ring(0, 0, 149, gold, 1)
      floral(0, 0, 129, d * 0.61, gold, plum)
    })
  } else {
    place(960, 540, 0, p, () => {
      dot(0, 0, 1150, pearl)
      for (let j = 0; j < 3; j++)
        floral(
          0,
          0,
          1050 - 310 * j,
          d * 0.48 + j * 0.3,
          gold,
          j % 2 ? '#fff9f7' : '#ecd9fb',
        )
      fox(0, 0, 1.53, bronze, pearl)
    })
  }
}
export function paint(ctx, time, images, subtitles = true) {
  c = ctx
  im = images
  t = time
  c.lineJoin = 'round'
  c.lineCap = 'round'
  c.imageSmoothingQuality = 'high'
  const i = cuts.findLastIndex((a) => a <= t)
  ;[moonGate, arrival, scroll, detail, ending][i](t - cuts[i])
  place(
    0,
    0,
    0,
    1,
    () => {
      dust(t - cuts[i])
      petals(t, 25, 1.54)
      border()
    },
    1 - glide(t, 41, 2),
  )
  if (subtitles) caption()
  cuts.slice(1, -1).forEach((s, j) => transition(t - s, j))
}
