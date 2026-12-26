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
      text('煙迷墨提', -w / 2 + 123, -4, 36)
      text(cue.text, 122, -5, 48, night)
    },
    Math.min(k, (cue.end - t) * 16),
  )
}
const stills = new Map()
// Static painted landscapes and vapor are painted once per Remotion tab.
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
const ink = '#140f2a',
  night = '#341f4c',
  violet = '#6a397f',
  white = '#fffdf8',
  pearl = '#fff3db',
  gold = '#f7cf88',
  rose = '#ea9eca'
function veil(op, draw) {
  place(0, 0, 0, 1, draw, op)
}
function ellipse(x, y, w, h, col) {
  c.beginPath()
  c.ellipse(x, y, w, h, 0, 0, tau)
  c.fillStyle = col
  c.fill()
}
function blossom(x, y, k, rot, col = rose, trim = gold) {
  place(x, y, rot, k, () => {
    for (let j = 0; j < 5; j++) {
      c.rotate(tau / 5)
      mark('M0 0Q-31 -28 -9 -51L0 -44L9 -51Q31 -28 0 0Z', col, trim, 1.35)
      line(0, -6, 0, -24, trim, 1.9)
      dot(0, -24, 2.7, trim)
    }
    dot(0, 0, 8, trim)
  })
}
// Hand-drawn profile with a pointed muzzle, long ears and a sweeping brush.
function fox(x, y, k, dir = 1, color = ink) {
  place(x, y, 0, k, () => {
    c.scale(dir, 1)
    mark(
      'M-31 0C-80 -25 -144 0 -140 -92C-130 -65 -93 -85 -68 -65Q-84 -69 -89 -79Q-44 -65 -44 -31L-29 -15Z',
      color,
    )
    mark(
      'M-140 -92Q-137 -56 -122 -41L-120 -57L-109 -43L-106 -66Q-130 -74 -140 -92Z',
      gold,
    )
    mark(
      'M-62 0Q-71 -38 -38 -62Q-15 -82 -13 -107L-24 -117L-13 -118L-17 -136L-9 -135L-15 -183L14 -153L33 -176L31 -145Q42 -140 48 -125L72 -117Q68 -106 45 -104L26 -102Q11 -92 26 -73L18 -77L24 -55L16 -61Q10 -46 26 -9Q40 -10 42 0H14L-4 -35L0 -7L12 -4V0Z',
      color,
    )
    mark('M-7 -167L6 -148L-4 -144Z', rose)
    mark('M27 -130L42 -125Q31 -121 27 -130Z', gold)
    mark('M-14 -103Q-4 -94 20 -97', null, '#e05262', 5)
    dot(19, -90, 5, gold)
  })
}
function lantern(x, y, k, angle) {
  place(x, y, angle, k, () => {
    line(0, -880, 0, -90, '#271933', 5)
    glow(0, 0, 231, '#ff834875')
    box(-48, -97, 96, 192, 15, ink)
    ellipse(
      0,
      0,
      74,
      81,
      grad(
        0,
        -80,
        0,
        85,
        '#a9315b',
        '#fc9274',
        '#ffdc94',
        '#f36954',
        '#962850',
      ),
    )
    for (let j = -5; j <= 5; j++) {
      const w = 74 * Math.sqrt(1 - (j * 0.16) ** 2)
      line(-w, j * 13, w, j * 13, '#72214b59', 2.4)
    }
    for (let j of [-1, 1]) {
      mark('M' + j * 33 + ' -78q' + j * 48 + ' 78 0 156', null, '#942c4891', 3)
      box(-47, j * 89 - 8, 94, 16, 4, ink)
      line(-45, j * 85, 45, j * 85, gold, 2)
    }
    blossom(0, 0, 0.61, 0, '#791944', '#ffe495')
    line(0, 92, 0, 131, gold, 4)
    diamond(0, 124, 13, rose, gold)
    for (let j = -3; j <= 3; j++)
      line(
        j,
        137,
        j * 3 + 9 * sin(t * 2),
        186 + 11 * cos(j),
        j % 2 ? '#d74165' : gold,
        3,
      )
  })
}
function wisteria(x, y, k, mirror) {
  const sprig = cache('wisteria', 620, 600, () => {
    mark('M-50 12Q98 88 289 50L528 38L307 75Q116 120 -40 81Z', '#161330')
    for (let j = 0; j < 29; j++) {
      const xx = 13 + j * 19,
        yy = 50 + 19 * sin(j * 0.18),
        n = 4 + Math.floor((21 - j * 0.58) * random(j + 19))
      place(xx, yy, 0.16 * random(j + 23), 1, () => {
        line(0, 0, 0, n * 17, '#63577d', 2)
        for (let i = n; i >= 0; i--) {
          const a = random(i * 19 + j * 543)
          const hue = ['#44295e', '#653980', '#8a51b5', '#c48aea', '#eab3fc'][
            Math.min(4, Math.floor((2.3 * i) / n + a * 2.58))
          ]
          place(
            i % 2 ? 8 : -8,
            17 * i,
            (i % 2 ? -1 : 1) * 0.67,
            1.14 - (0.49 * i) / n,
            () => {
              mark('M0 -6 Q-24 5 -3 30 Q17 13 0 -6Z', hue)
              mark('M-2 23Q-9 14 -3 9', null, '#fdc7ff65', 2.4)
            },
          )
        }
      })
    }
  })
  place(x, y, 0.026 * sin(t * 0.89 + mirror), k, () => {
    c.scale(mirror, 1)
    c.drawImage(sprig, 0, 0)
  })
}
function mountain(layer) {
  return cache('ridge' + layer, 2520, 548, () => {
    const colors = ['#8c68a9', '#5b4988', '#352c5c', '#211d46']
    const height = (x) =>
      210 +
      62 * sin(x * 0.007 + layer * 3.4) +
      82 * cos(x * 0.0091 + layer) +
      23 * cos(x * 0.017 + layer) +
      10 * sin(x * 0.046 + layer * 12) +
      9 * random(x)
    c.beginPath()
    c.moveTo(0, 548)
    for (let x = 0; x <= 2520; x += 6) c.lineTo(x, height(x))
    c.lineTo(2520, 548)
    c.closePath()
    c.fillStyle = colors[layer]
    c.fill()
    if (layer >= 2)
      for (let i = 0; i < 520; i++) {
        const x = 2520 * random(i + 13),
          y = height(x),
          h = 18 + 48 * random(i + 81)
        mark(
          'M' +
            x +
            ' ' +
            (y - h) +
            'l-7 ' +
            h * 0.57 +
            'h4l-12 ' +
            h * 0.89 +
            'h30l-12 -' +
            h * 0.89 +
            'h4Z',
          colors[layer],
        )
      }
  })
}
function torii(x, y, k, col = '#301836') {
  place(x, y, 0, k, () => {
    for (const s of [-1, 1]) {
      mark('M' + s * 134 + ' 0L' + s * 114 + ' -265', null, col, 26)
      line(s * 136, 6, s * 130, -54, ink, 40)
      line(s * 129, -212, s * 122, -77, '#eb9378', 3)
    }
    rect(-158, -220, 316, 15, col)
    rect(-18, -264, 36, 58, col)
    mark('M-198 -301Q0 -264 198 -301L178 -269Q0 -246 -178 -269Z', col)
    mark('M-202 -309Q0 -271 202 -309L197 -294Q0 -258 -197 -294Z', ink)
    mark('M-189 -294Q0 -261 189 -294', null, gold, 2)
    mark('M-110 -201Q0 -155 110 -201', null, '#eda77a', 4)
    for (let i = -2; i <= 2; i++)
      place(41 * i, -178 - 3 * i * i, 0.04 * sin(t + i), 1, () =>
        mark('M0 0H9L4 13H11L5 33H1L3 18H-5Z', cream),
      )
  })
}
const cream = '#ffe7c2'
function mist() {
  return cache('wisps', 640, 185, () => {
    const pixels = c.createImageData(640, 185)
    if (!pixels) return
    function noise(x, y) {
      const i = Math.floor(x),
        j = Math.floor(y)
      const h = (u, v) => random(u + 971 * v)
      const blend = (a, b, p) => a + (b - a) * p * p * (3 - 2 * p)
      return blend(
        blend(h(i, j), h(i + 1, j), x - i),
        blend(h(i, j + 1), h(i + 1, j + 1), x - i),
        y - j,
      )
    }
    for (let i = 0; i < 640 * 185; i++) {
      const x = i % 640,
        y = Math.floor(i / 640)
      let u = x / 141,
        v = y / 40 + noise(x / 130, y / 103),
        f = 0
      for (let n = 0; n < 5; n++) {
        f += noise(u, v) * 0.5 ** (n + 1)
        u = 2.18 * u + 31
        v *= 2.09
      }
      pixels.data.set(
        [
          246,
          191,
          255,
          Math.max(0, (f - 0.25) * 414) * sin((PI * y) / 185) ** 2,
        ],
        i * 4,
      )
    }
    c.putImageData(pixels, 0, 0)
  })
}
function vapor(y, s, a) {
  veil(a, () =>
    c.drawImage(
      mist(),
      -340 + 268 * sin(0.17 * t + s),
      y + 27 * cos(0.42 * t + s),
      2600,
      443,
    ),
  )
}
function moon(x, y, r) {
  glow(x, y, r * 1.95, '#ffcca1ad')
  glow(x, y, r * 1.17, '#fff5cbcd')
  dot(x, y, r, grad(x, y - r, x, y + r, '#fffef6', '#fff1c9', '#ffbd9f'))
  ring(x, y, r + 13, '#ffe8b5ca', 2.3)
  for (let j = 0; j < 4; j++)
    ring(x, y, r + 26 + j * 2, '#fff1b7ac', 1.6, (j * PI) / 2 + t * 0.09, 0.8)
  for (let i = 0; i < 4; i++) {
    const a = (i * PI) / 2 + t * 0.09
    sparkle(x + cos(a) * (r + 29), y + sin(a) * (r + 29), 12, gold, a)
  }
}
function scene(mx, my, r, pan) {
  rect(
    0,
    0,
    W,
    H,
    grad(0, 0, 0, 710, '#141537', '#392460', '#915498', '#f4a6ab', '#fbc69f'),
  )
  for (let i = 0; i < 108; i++) {
    const x = random(i + 99) * 2100 - 90 + 0.09 * pan,
      y = random(i + 81) * 550
    dot(x, y, 0.9 + random(i) * 1.8, '#fff1dcad')
    if (i % 11 === 0) sparkle(x, y, 8 + 5 * sin(i + 2 * t), pearl)
  }
  moon(mx, my, r)
  for (let i = 0; i < 4; i++) {
    const dx = pan * (0.26 + i * 0.245) + 16 * sin(t * 0.24 + i)
    c.drawImage(mountain(i), dx - 300, 233 + i * 71)
    if (i === 1) vapor(314, 2, 0.67)
  }
  rect(
    0,
    718,
    W,
    362,
    grad(0, 718, 0, H, '#bc84b1', '#503b79', '#182047', '#110e29'),
  )
  for (let i = 0; i < 128; i++) {
    const f = random(i + 12)
    const x =
      mx + (f * 420 + 86) * sin(18 * i + 0.8 * t) + sin(t * 1.7 + i) * 26
    const y = 720 + 340 * f
    ellipse(
      x,
      y,
      7 + random(i) * 59,
      1 + f * 1.45,
      i % 4 ? '#ffdfb155' : '#fff7cba0',
    )
  }
  for (let j = 0; j < 19; j++) {
    const x = fract(j * 0.63) * 1920 + pan * 0.35
    const y = 730 + random(j) * 127
    glow(x, y, 40, '#ffa662a5')
    box(x - 6, y - 14, 12, 17, 4, cream)
    line(x, y + 9, x, y + 21, gold, 1.6)
  }
  vapor(579, 0, 0.42)
}
// Asanoha geometry, tiled behind the title and on the folding screens.
function hemp(x, y, w, h, alpha) {
  const tile = cache('asanoha', 208, 120, () => {
    for (let v = -1; v < 3; v++)
      for (let u = -1; u < 3; u++)
        place(u * 104, 60 * (u % 2) + v * 120, 0, 1, () => {
          for (let j = 0; j < 6; j++) {
            c.rotate(PI / 3)
            mark(
              'M0 0L34.64 -60L69.28 0Z M34.64 -60L34.64 -20L0 0M34.64 -20L69.28 0',
              null,
              gold,
              1.1,
            )
          }
        })
  })
  const pat = c.createPattern(tile, 'repeat')
  const width = w / 12
  for (let j = 0; j < 12; j++)
    veil(alpha * Math.min(1, (x === 0 ? 12 - j : 1 + j) * 0.18), () =>
      rect(x + j * width, y, width, h, pat),
    )
}
function scroll(x, y, width, dir) {
  place(x, y, 0, 1, () => {
    c.scale(dir, 1)
    mark(
      'M0 0h' + width + 'q25 0 25 14t-25 14h-69q-21 0 -21 12t21 12h114',
      null,
      gold,
      2,
    )
    line(0, 9, width + 7, 9, '#ffdfaeaa', 6)
    diamond(width + 60, 52, 5, gold)
  })
}
function margin() {
  for (let side of [-1, 1])
    place(side < 0 ? W : 0, 0, 0, 1, () => {
      c.scale(side, 1)
      mark(
        'M33 880V33H362M50 648V117L117 50H517M34 103H106V34',
        null,
        '#ffe0aa99',
        2,
      )
      mark(
        'M33 890V1047H341M50 781V978L102 1030H413M33 982H99V1047',
        null,
        '#ffe0aa99',
        2,
      )
      blossom(64, 1015, 0.5, 0.72, night, gold)
    })
}
function petal(x, y, k, a, col) {
  place(x, y, a, k, () => {
    c.scale(0.65 + 0.31 * cos(a * 1.65), 1)
    mark(
      'M0 25C-29 4 -18 -19 -5 -22L0 -15L8 -23Q31 -3 0 25',
      col,
      '#fff5fe80',
      0.85,
    )
    mark('M0 23Q-6 2 1 -13Q7 5 0 23', '#ffffff47')
  })
}
function drift(foreground = false) {
  for (let i = 0; i < (foreground ? 23 : 66); i++) {
    const j = i + (foreground ? 143 : 1),
      b = random(j * 9 + 51)
    const speed = (foreground ? 1.5 : 1) * (0.042 + b * 0.036)
    const f = fract(random(j + 7) + t * speed)
    let x =
      2380 * fract(random(j + 57) + t * speed * 0.43) -
      226 +
      99 * sin(j + t * 1.26)
    const y = f * 1450 - 164 + 44 * cos(t * 1.36 + j)
    if (foreground)
      x =
        (i % 2 ? W : 0) +
        (i % 2 ? -1 : 1) * (random(j) * 151 + 81 * cos(0.8 * t + j))
    petal(
      x,
      y,
      (foreground ? 0.87 : 0.16) + b * 0.56,
      t * (1.39 + b) + j,
      ['#e2aeff', '#9659cd', '#ffcbf7', '#bc75ea'][j % 4],
    )
  }
}
function silk(y, a, alpha = 1) {
  const h = (x) =>
    y +
    106 * sin(x * 0.003 + 1.12 * t + a) +
    53 * sin(x * 0.0054 - 0.58 * t + a)
  veil(alpha, () => {
    const color = grad(
      0,
      0,
      W,
      0,
      '#ab75fa00',
      '#ffd1e66b',
      '#fff1b9d9',
      '#b5a1ff91',
      '#feaaff00',
    )
    for (let i = 0; i < 6; i++) {
      c.beginPath()
      for (let x = -20; x < 1960; x += 19)
        c.lineTo(x, h(x) + i * 9 * sin(0.005 * x + t * 0.8))
      c.lineWidth = i === 0 ? 3 : i === 1 ? 9 : 1.35
      c.strokeStyle = color
      c.stroke()
    }
    const q = 2200 * fract(t * 0.183 + a) - 113
    glow(q, h(q), 69, '#ffb55ebf')
    sparkle(q, h(q), 17, white)
  })
}
// Camera anchors are source pixels. All artwork shots use uniform scale.
function portrait(x, y, k, px = 505, py = 226, a = 0) {
  place(x, y, a, k, () => c.drawImage(im.moti, -px, -py))
}
function lyrics(str, x, y, size, s, space = 1.21, vertical = false) {
  for (const [i, ch] of [...str].entries()) {
    const k = glide(s, 0.18 * i, 0.79)
    const d = (i - (str.length - 1) / 2) * size * (space + 0.22 * (1 - k))
    place(
      x + (vertical ? 0 : d),
      y + (vertical ? d : 0) + 22 * (1 - k),
      0,
      1.07 - 0.07 * k,
      () => {
        text(ch, 2, 7, size, ink, night, size * 0.046)
        text(
          ch,
          0,
          0,
          size,
          grad(0, -0.42 * size, 0, 0.51 * size, white, '#fff1dd', '#ffc7cf'),
          '#fff7e6',
          1,
        )
      },
      k,
    )
  }
}
function shade(left = false) {
  rect(
    0,
    0,
    W,
    H,
    grad(
      left ? 1250 : 667,
      0,
      left ? 90 : 1830,
      0,
      '#120c2900',
      '#1c1039eb',
      '#100b26f2',
    ),
  )
}
function wreath(x, y, r, s) {
  const fill = open(s, 0, 2.35)
  if (fill <= 0) return
  place(x, y, -t * 0.039, 1, () => {
    for (let j = 0; j < 3; j++)
      ring(
        0,
        0,
        r + j * 10,
        j === 1 ? gold : '#f6d3ab77',
        j === 1 ? 3 : 1.4,
        PI * 0.6 + j * 0.16,
        fill * (5.95 - j * 0.13),
      )
    for (let d of [-1, 1])
      place(0, 0, PI * 0.64 + (d < 0 ? PI : 0), fill, () => {
        blossom(r, -12, 0.82, 0.38, '#7f4795')
        blossom(r - 29, 51, 0.47, 0.66, '#c177b9')
        blossom(r + 37, 57, 0.35, 0, '#bc7ea0')
      })
  })
}
function opening(s) {
  const p = glide(s, 0, 3.38),
    q = glide(s, 3.38, 4.62),
    x = 923 - 405 * p + 30 * q
  scene(x, 331, 408 - 91 * p, 124 - 227 * p)
  drift()
  veil(p, () => {
    shade()
    hemp(1035, 0, 885, H, 0.072)
  })
  silk(772, 0.2, 0.76)
  portrait(
    x,
    417 - 43 * p + 11 * cos(t * 1.48),
    1.54 - 0.41 * p + 0.14 * q,
    499,
    227,
    -0.018 + 0.013 * sin(t),
  )
  const tx = 1400
  veil(glide(s, 1.56, 1.34), () => {
    glow(tx, 469, 435, '#cb7bd044')
    wreath(tx, 463, 352, s - 1.67)
    dot(tx, 295, 93, grad(tx, 208, tx, 378, cream, '#ffb084'))
    fox(tx + 16, 361, 0.74)
    scroll(965, 692, 217, 1)
    scroll(1835, 692, 217, -1)
  })
  lyrics('煙迷墨提', tx, 489, 161, s - 2.27, 1.17)
  lyrics('狐狸少女', tx, 629, 46, s - 3.62, 1.65)
  veil(0.85, () => {
    wisteria(-53, -74, 0.91, 1)
    wisteria(1978, -75, 0.72, -1)
    lantern(149, 281, 0.71, 0.055 * sin(t * 1.5))
  })
  silk(879, 2, 0.64)
}
function biography(s) {
  const p = glide(s, 0.28, 5.4),
    q = glide(s, 5.9, 4)
  const x = 1411 - 62 * p
  scene(x, 346, 410 - 77 * p, -115 + 206 * p)
  drift()
  shade(true)
  hemp(0, 0, 814, H, 0.074)
  wreath(x, 418, 414, s)
  portrait(
    x,
    402 - 95 * p + 7 * sin(t),
    1.54 - 0.53 * p + 0.17 * q,
    502,
    229,
    0.014 * sin(t * 0.8),
  )
  const k = open(s, 0, 1)
  place(
    467 - 145 * (1 - k),
    465,
    0,
    1,
    () => {
      mark(
        'M-377 -296L-313 -360H313L377 -296V299L313 363H-313L-377 299Z',
        grad(0, -360, 0, 365, '#120b2feb', '#392150f7', '#160c2ef5'),
        gold,
        2.7,
      )
      mark(
        'M-358 -279L-294 -343H294L358 -279V282L294 346H-294L-358 282Z',
        null,
        '#efbe93be',
        1.8,
      )
      for (let d of [-1, 1]) {
        blossom(d * 309, -292, 0.58, 0.18, '#894e86')
        blossom(d * 309, 295, 0.58, 0.38, '#9d6184')
      }
      lyrics('煙迷墨提', 0, -251, 83, s - 0.2)
      line(-265, -160, 265, -160, gold, 1.6)
      diamond(0, -160, 12, gold)
      for (const [i, [key, value]] of profile.entries()) {
        const a = open(s, 0.72 + i * 0.62, 1.05)
        place(
          -35 * (1 - a),
          -94 + i * 99,
          0,
          1,
          () => {
            text(key, -188, 0, 41, gold)
            diamond(-71, 2, 5, rose)
            text(value, 125, 0, i < 2 ? 58 : 47, white)
            if (i < 3) line(-273, 52, 273, 52, '#ffc9af55', 1.3)
            if (i === 2)
              for (let j = 0; j < 2; j++) {
                dot(39 + j * 151, 38, 9, gold)
                dot(39 + j * 151, 38, 7, j ? '#100c1c' : '#643692')
              }
          },
          a,
        )
      }
    },
    k,
  )
  // Fox appears in the lower cartouche on the word 狐狸.
  veil(glide(s, 3.62, 0.92), () => {
    dot(468, 775, 69, grad(0, 708, 0, 844, pearl, '#ffba90'))
    fox(481, 828, 0.6)
    scroll(226, 765, 104, 1)
    scroll(715, 765, 104, -1)
  })
  wisteria(1930, -78, 0.9, -1)
  lantern(1795, 345, 0.67, 0.069 * cos(t))
  silk(943, 1, 0.57)
}
function bridge(x, y, k) {
  place(x, y, 0, k, () => {
    mark('M-585 156Q0 -143 585 156V206Q0 -68 -585 206Z', ink)
    for (let i = -8; i <= 8; i++) {
      const h = 6 + 148 * (i / 8) ** 2
      line(73 * i, h + 6, 73 * i, h - 104, ink, 15)
      dot(73 * i, h - 106, 9, gold)
    }
    for (let j of [-96, -56, 0]) {
      mark(
        'M-585 ' + (154 + j) + 'Q0 ' + (-142 + j) + ' 585 ' + (154 + j),
        null,
        j === -56 ? '#693354' : ink,
        12,
      )
    }
  })
}
function breeze(s) {
  const p = glide(s, 0, 6.85)
  const x = 470 - 81 * p
  scene(x, 321 - 33 * p, 213 + 24 * p, 242 - 383 * p)
  torii(x + 5, 727, 0.98 - 0.16 * p)
  drift()
  bridge(x, 807, 0.73)
  fox(x + 185 - 62 * p, 823, 0.86, -1)
  // Travel from the fox brush and embroidered sleeve to the hair and ears.
  const scale = 1.59 - 0.54 * p
  const h = 888 - 633 * p
  portrait(
    1341 + 57 * p,
    484 - 118 * p,
    scale,
    285 + 211 * p,
    h,
    -0.035 + 0.054 * p,
  )
  wisteria(-58, -58, 0.91, 1)
  lantern(110, 343, 0.7, 0.06 * sin(t * 1.3))
  silk(875, 0, 0.8)
  veil(glide(s, 2.2, 1.08), () => {
    box(718, 169, 99, 331, 49, '#271533d9', gold, 3.7)
    blossom(768, 213, 0.37, 0.3, '#af70cf')
    diamond(768, 444, 7, gold)
  })
  lyrics('微風', 767, 325, 63, s - 2.47, 1.32, true)
}
function stillness(s) {
  const q = glide(s, 0, 6.3)
  scene(1423, 340, 280 + 39 * q, -146 + 287 * q)
  drift()
  bridge(1496, 776, 0.93)
  fox(1490, 790, 0.95, -1)
  wisteria(1980, -74, 1.12, -1)
  lantern(1827, 367, 0.78, 0.084 * cos(t * 1.3))
  silk(608, 2, 0.66)
  portrait(
    489 + 68 * q,
    472 - 114 * q,
    1.9 - 0.62 * q,
    496,
    222,
    0.037 - 0.042 * q,
  )
  veil(glide(s, 0.92, 0.95), () => {
    box(1371, 148, 104, 357, 51, '#301c46e6', gold, 4)
    blossom(1423, 197, 0.45, 0.6, '#94528b')
    diamond(1423, 457, 8, gold)
  })
  lyrics('月光', 1423, 319, 69, s - 1.16, 1.3, true)
  for (let i = 0; i < 11; i++) {
    const a = t * 1.2 + i * 1.61,
      x = 1421 + 254 * cos(a),
      y = 737 - 474 * fract(t * 0.17 + i * 0.38)
    glow(x, y, 37, '#ffca74e6')
    sparkle(x, y, 7, white, a)
  }
  silk(931, 3, 0.69)
}
function lanternPath(k) {
  for (let side of [-1, 1]) {
    const x = 960 + side * (648 + 185 * k)
    torii(x, 737, 0.71 + 0.12 * k)
    wisteria(side === 1 ? 1985 : -65, -74, 1.14, -side)
    lantern(
      960 + side * (792 + 68 * k),
      314 + 50 * side,
      0.96,
      0.064 * sin(t * 1.31 + side),
    )
    lantern(960 + side * (592 + 103 * k), 163, 0.51, 0.07 * sin(t + side))
  }
}
function farewell(s) {
  const q = glide(s, 0, 7.54),
    z = glide(s, 6.7, 9.3 - 6.7)
  const x = 960 - 407 * z
  scene(x, 379, 324 + 39 * q - 38 * z, -86 + 198 * q)
  drift()
  lanternPath(q)
  glow(960, 676, 494, '#fed1ed8c')
  veil(1 - z, () => {
    ellipse(960, 895, 518, 33, '#362147bd')
    ellipse(960, 887, 420, 17, '#ffe2a06b')
    for (let j = 0; j < 6; j++) {
      const p = fract(0.26 * t + j / 6)
      place(
        960,
        895,
        0,
        1,
        () => {
          c.scale(1, 0.092)
          ring(0, 0, 239 + 392 * p, cream, 5)
        },
        0.58 * sin(p * PI),
      )
    }
    for (const d of [-1, 1]) fox(960 + d * (478 + 25 * q), 883, 0.77, -d)
  })
  const scale = 0.532 + 0.021 * q + 0.75 * z
  const y = 75 - 34 * q + 4 * cos(t * 1.2) + 17 * z
  portrait(x, y + 227 * scale, scale, 497, 227, 0.007 * sin(t))
  veil(z, () => {
    shade()
    hemp(1024, 0, 896, H, 0.052)
    wreath(1417, 465, 313, s - 7.4)
    blossom(1417, 296, 0.97, t * 0.22, '#b374bb')
    scroll(1082, 605, 189, 1)
    scroll(1752, 605, 189, -1)
  })
  lyrics('美好的時光', 1417, 454, 119, s - 8.28, 1.17)
  silk(925, 1.8, 0.79)
}
function screen(d) {
  const w = 1 - glide(abs(d), 0.045, 0.835)
  if (w <= 0) return
  for (let side of [-1, 1])
    place(960 + side * (1 - w) * 1040, 0, 0, 1, () => {
      c.scale(side, 1)
      rect(0, 0, 1070, H, grad(0, 0, 0, H, '#180d2b', '#773d77', '#efa29c'))
      hemp(0, 0, 1070, H, 0.26)
      for (let j = 0; j < 6; j++) {
        rect(188 * j, 0, 13, H, ink)
        rect(0, 186 * j, 1070, 10, ink)
      }
      rect(0, 0, 32, H, ink)
      rect(23, 0, 3, H, gold)
      for (let j = 0; j < 4; j++)
        blossom(158 + j * 22, 770 + j * 62, 0.66 - j * 0.08, 0.4, night)
    })
}
function sweep(d) {
  const p = glide(d, -0.82, 1.64)
  veil(1 - glide(abs(d), 0.02, 0.56), () => {
    rect(0, 0, W, H, grad(0, 0, W, H, '#241241', '#91499e', '#ffd1b2'))
    silk(493, 2)
  })
  for (let i = 0; i < 54; i++) {
    const x = -940 + 3870 * p + 665 * sin(i * 3 + 1),
      y = 1430 * random(i + 712) - 168 + 147 * cos(i + p * 5)
    petal(
      x,
      y,
      1 + 6 * random(i + 521),
      i + 5 * p,
      ['#7c4aaa', '#ce91ef', '#ffc0ee', '#f2d4fc'][i % 4],
    )
  }
}
export function paint(ctx, time, images, subtitles = true) {
  c = ctx
  t = time
  im = images
  c.lineCap = 'round'
  c.lineJoin = 'round'
  c.imageSmoothingQuality = 'high'
  const starts = [cuts[0], cuts[1], cuts[2], 24.88, cuts[3]]
  const i = starts.findLastIndex((a) => a <= t)
  ;[opening, biography, breeze, stillness, farewell][i](t - starts[i])
  vapor(768, 5, 0.33)
  drift(true)
  margin()
  for (let j = 1; j < starts.length; j++) {
    const d = t - starts[j]
    if (abs(d) < 0.9) {
      if (j === 1) screen(d)
      else sweep(d)
    }
  }
  if (subtitles) caption()
  if (t < 1.68) {
    const p = glide(t, 0, 1.68)
    for (let i = 0; i < 19; i++)
      petal(
        1110 + 1187 * sin(i * 38) + 2093 * p,
        H * random(i + 16) - 256 * p,
        2 + 3 * random(i + 780),
        i + 3 * p,
        i % 2 ? '#cf9ee6' : '#ac73d8',
      )
  }
  if (t > 43.23) {
    const p = glide(t, 43.23, 1.74)
    for (let j = 0; j < 56; j++)
      petal(
        -1880 + 3300 * p + 1920 * random(7 + j),
        1250 * random(j + 58) - 80 + 174 * sin(j + p * 4),
        1.5 + 4.2 * random(j + 17),
        j + p * 4,
        j % 2 ? '#ce86ef' : '#fdd1f3',
      )
    veil(p, () => glow(806, 368, 1810, '#fff3d7'))
    veil(glide(t, 44, 0.91), () => rect(0, 0, W, H, '#fff2e0'))
  }
}
