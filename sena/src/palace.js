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
function text(str, x, y, size, col, face = '700 "Noto Serif TC"', edge) {
  const [weight, ...family] = face.split(' ')
  c.font = weight + ' ' + size + 'px ' + family.join(' ')
  c.textBaseline = 'middle'
  c.textAlign = 'center'
  if (edge) {
    c.lineWidth = Math.max(size * 0.034, 1.5)
    c.strokeStyle = edge
    c.strokeText(str, x, y)
  }
  c.fillStyle = col
  c.fillText(str, x, y)
}
function latin(str, x, y, size, col, tracking = 5) {
  c.letterSpacing = tracking + 'px'
  text(str, x, y, size, col, '400 Georgia, serif')
  c.letterSpacing = '0px'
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
function reveal(s, str, x, y, size, spacing, col, dir = 1) {
  for (const [i, ch] of [...str].entries()) {
    const p = open(s, 0.17 * i, 1.08)
    place(
      x + (i - (str.length - 1) / 2) * spacing * dir,
      y + 48 * (1 - p),
      0,
      0.88 + 0.12 * p,
      () => {
        text(ch, 0, 0, size, col, '700 "Noto Serif TC"', '#4b235092')
      },
      glide(s, 0.17 * i, 0.72),
    )
  }
}
function rule(x, y, w, p, col = gold) {
  const len = w * p
  for (const a of [-1, 1]) {
    line(x + 20 * a, y, x + len * a, y, col, 2)
    diamond(x + len * a, y, 6 * p, col)
  }
  diamond(x, y, 9 * p, col)
}
function brand(s) {
  scene('hall', 960, 540, 1.05 + 0.05 * s)
  rect(0, 0, W, H, '#48236e47')
  glow(960, 512, 761, '#fff2ffc9')
  place(960, 523, 0, 0.91 + open(s, 0, 3) * 0.11, () => {
    dot(0, 0, 461, '#fffcf5ef')
    garland(0, 0, 468, s)
    if (im.logo) {
      const w = 835,
        h = (w * im.logo.height) / im.logo.width
      c.drawImage(im.logo, -w / 2, -h / 2, w, h)
      return
    }
    place(
      0,
      -13,
      0,
      0.88,
      () => {
        const p = glide(s, 0.17, 1.09)
        c.save()
        c.setLineDash([1200 * p, 1300])
        mark(
          'M-294 -28 Q-35 -180 270 -97 M-236 210 Q0 310 234 166',
          null,
          '#905cb6',
          4,
        )
        mark(
          'M0 -245 Q50 -141 101 -100 Q42 -42 0 14 Q-42 -42 -101 -100 Q-50 -141 0 -245Z',
          pearl,
          '#7444ca',
          10,
        )
        mark('M0 -200 L70 -100 L0 7 L-70 -100Z', pearl, '#7444ca', 7)
        c.restore()
        sparkle(0, -100, 64 * p, '#9555cd')
        sparkle(0, -100, (37 + 8 * sin(s * 5)) * p, '#debfff')
        for (const [i, ch] of [...'奈語宇俱樂部'].entries()) {
          let q = open(s, 0.46 + i * 0.09, 0.89)
          place(
            (i - 2.5) * 150,
            63 + 39 * (1 - q),
            0,
            1,
            () => text(ch, 0, 0, 130, '#211627', '400 "Noto Sans TC"'),
            q,
          )
        }
        sparkle(-298, 181, 19 * p, '#988cce')
        sparkle(328, -82, 21 * p, '#a884dc')
        for (const [X, Y] of [
          [-216, 169],
          [289, 158],
          [292, -44],
        ])
          dot(X, Y, 6 * p, '#9461b9')
      },
      open(s, 0, 0.68),
    )
    for (const a of [-1, 1]) {
      floral(0, 355 * a, 33, 0.16 * s, bronze)
      for (let i = 0; i < 4; i++) diamond((i - 1.5) * 112, 355 * a, 5, bronze)
    }
  })
  for (const a of [-1, 1]) {
    const X = 960 + a * (1120 - 1120 * glide(s, 0.3, 2.66)),
      Y = 540 + a * 282
    glow(X, Y, 143, '#fff5bdc8')
    rect(
      X - 440,
      Y,
      880,
      3,
      grad(X - 440, Y, X + 440, Y, '#ffde8400', '#fff8ca', '#ffde8400'),
    )
    sparkle(X, Y, 33)
  }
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
      reveal(
        s - 1.43,
        '瀨奈白狸',
        0,
        -34,
        180,
        203,
        grad(0, -116, 0, 52, pearl, pearl, '#f8d593'),
      )
      rule(0, 101, 344, open(s, 2.06, 1))
      reveal(s - 3.7, '貍宴城公主', 0, 171, 54, 74, pearl)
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
    place(
      0,
      -184,
      0,
      1,
      () => text('瀨奈白狸', 0, 0, 74, ink),
      open(s, 0.38, 0.86),
    )
    rule(0, -120, 340, open(s, 0.58, 1), bronze)
    profile.forEach(([key, value], i) => {
      let d = 1.06 + i * 1.23,
        F = open(s, d, 0.95),
        Y = -69 + 86 * i
      place(
        0,
        Y,
        0,
        1,
        () => {
          if (i < 4) line(-310, 43, 310, 43, '#d4b185', 1.3)
          diamond(-293, 0, 7, bronze)
          text(key, -178, 0, 40, plum)
          line(-64, -22, -64, 22, '#c6985f', 2)
          text(value, 122 + 64 * (1 - F), 0, 48, ink)
          if (i === 4) {
            dot(277, 0, 13, pearl)
            ring(277, 0, 13, bronze, 2)
            dot(308, 0, 13, plum)
          }
          const pulse = sin(PI * progress(s, d, 1.21))
          sparkle(-286 + 596 * F, 42, 19 * pulse, '#e5aa43')
        },
        F,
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
    reveal(age - 0.11, '貍宴城公主', 1373, 583, 111, 132, pearl)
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
        pearl,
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
        for (let [i, ch] of [...str].entries()) {
          const k = open(s, 1.18 + i * 0.17, 0.92)
          place(
            0,
            (i - (str.length - 1) / 2) * (size + 19) + 26 * (1 - k),
            0,
            1,
            () => text(ch, 0, 0, size, pearl),
            k,
          )
        }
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
  const cue = cues.find((q) => t >= q.start && t < q.end)
  if (!cue) return
  const p = open(t, cue.start, 0.18)
  const w = cue.text.length * 24 + 88
  place(
    960,
    968 + 14 * (1 - p),
    0,
    1,
    () => {
      rect(
        -w - 100,
        -49,
        2 * w + 200,
        98,
        grad(
          -w - 100,
          0,
          w + 100,
          0,
          '#23082700',
          '#2b103eea',
          '#2b103ef5',
          '#2b103eea',
          '#23082700',
        ),
      )
      for (let a of [-1, 1]) {
        line(
          -w,
          49 * a,
          w,
          49 * a,
          grad(-w, 0, w, 0, '#f9dc9600', gold, '#f9dc9600'),
          2,
        )
        diamond((w - 32) * a, 0, 7, gold)
      }
      text(cue.text, 0, -2, 46, pearl, '700 "Noto Serif TC"', ink)
    },
    Math.min(p, (cue.end - t) * 13),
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
export function paint(ctx, time, images) {
  c = ctx
  im = images
  t = time
  c.lineJoin = 'round'
  c.lineCap = 'round'
  c.imageSmoothingQuality = 'high'
  const i = cuts.findLastIndex((a) => a <= t)
  ;[brand, arrival, scroll, detail, ending][i](t - cuts[i])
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
  caption()
  cuts.slice(1, -1).forEach((s, j) => transition(t - s, j))
}
