import { emblem } from '../src/paint.js'
import { cues, finale, names, colors, portraits } from './edit.mjs'
const { cos, sin, PI, exp } = Math,
  tau = 2 * PI
const order = [4, 2, 6, 7, 3, 0, 1, 5]
const arrival = cues
  .filter((q) => q.start >= finale)
  .map((q) => q.start - finale)
const eye = [0.185, 0.19, 0.153, 0.128, 0.124, 0.123, 0.151, 0.23]
const clamp = (x) => Math.min(1, Math.max(0, x))
const ease = (x, a, b) => {
  const p = clamp((x - a) / b)
  return p * p * (3 - 2 * p)
}
const lerp = (x, y, p) => x + (y - x) * p
const rnd = (i) => Math.abs(Math.sin(i * 53.178 + 8.164) * 1396.53) % 1
const night = '#1c104f',
  cream = '#fff1cc'
const starPath = new Path2D(
  'M0 -1 Q.085 -.1 .84 0 Q.085 .1 0 1 Q-.085 .1 -.84 0 Q-.085 -.1 0 -1',
)
export function stage(c, t, art) {
  function local(x, y, k, a, fn, op = 1) {
    if (k <= 0 || op <= 0) return
    c.save()
    c.translate(x, y)
    c.scale(k, k)
    c.rotate(a)
    c.globalAlpha *= clamp(op)
    fn()
    c.restore()
  }
  function radial(x, y, r, col, alpha = 1) {
    if (r <= 0 || alpha <= 0) return
    const g = c.createRadialGradient(x, y, 0, x, y, r)
    g.addColorStop(0, col)
    g.addColorStop(1, col + '00')
    c.save()
    c.globalAlpha *= clamp(alpha)
    c.fillStyle = g
    c.fillRect(x - r, y - r, r * 2, r * 2)
    c.restore()
  }
  function ring(x, y, rx, ry, a, col, w, lo = 0, hi = tau) {
    c.beginPath()
    c.ellipse(x, y, rx, ry, a, lo, hi)
    c.strokeStyle = col
    c.lineWidth = w
    c.stroke()
  }
  function star(x, y, r, col = '#fff', a = 0) {
    local(x, y, r, a, () => {
      c.fillStyle = col
      c.fill(starPath)
    })
  }
  function txt(
    text,
    x,
    y,
    size,
    fill = '#fff',
    edge = 0,
    font = '900 @px "Noto Sans TC"',
  ) {
    c.save()
    c.translate(x, y)
    c.fillStyle = fill
    c.font = font.replace('@', size)
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    if (edge) {
      c.strokeStyle = '#29164ece'
      c.lineWidth = edge
      c.lineJoin = 'round'
      c.strokeText(text, 0, 0)
    }
    c.fillText(text, 0, 0)
    c.restore()
  }
  function portrait(i, x, y, h) {
    const im = art[portraits[i]],
      w = (h * im.width) / im.height
    c.drawImage(im, x - w / 2, y, w, h)
  }
  const assemble = ease(t, 28.46, 2.51),
    pull = ease(t, 29.23, 5.85)
  const bg = c.createLinearGradient(0, 0, 320, 1080)
  ;['#0e0b33', '#392782', '#8449be', '#2c196d', '#130e3f'].forEach((v, i) =>
    bg.addColorStop(i / 4, v),
  )
  c.fillStyle = bg
  c.fillRect(0, 0, 1920, 1080)
  for (let i = 0; i < 10; i++) {
    const x = i * 245 - 200 + 100 * sin(t * 0.17 + i),
      y = 500 + 230 * cos(0.68 * i + t * 0.14)
    radial(x, y, 295 + 150 * rnd(i), i % 2 ? '#ed7fda' : '#569afa', 0.28)
  }
  for (let i = 0; i < 520; i++) {
    const z = rnd(i + 71),
      x = ((rnd(i) * 2090 + 9 * t * (0.2 + z)) % 2090) - 85,
      y = ((rnd(i + 20) * 1200 + 1200 - 8 * t * (0.4 + z)) % 1200) - 60
    const a = 0.63 + 0.36 * sin(i + 2 * t)
    c.fillStyle = i % 3 ? '#fff9fe' : '#ffe6a8'
    c.globalAlpha = a
    c.beginPath()
    c.arc(x, y, 0.5 + z * 1.72, 0, tau)
    c.fill()
    if (i % 12 === 0) star(x, y, (6 + 10 * z) * a, cream, t * 0.25 + i)
  }
  c.globalAlpha = 1
  for (let i = 0; i < 8; i++) {
    const angle = t * 0.24 + i * 0.813
    const x = 960 + (1090 - 780 * exp(-((t - 31.12) ** 2))) * cos(angle)
    const y = 520 + 490 * sin(angle)
    radial(x, y, 175, colors[i], 0.29)
    local(
      960,
      524,
      1,
      0,
      () => {
        ring(
          0,
          0,
          1090,
          381,
          0.35 * sin(t * 0.23 + i),
          colors[i] + '66',
          1.8,
          angle,
          angle + 3.8,
        )
      },
      0.6,
    )
  }
  for (let i = 0; i < 5; i++) {
    const a = (t * 0.19 + i * 0.32) % 1
    local(
      1850 - 2250 * a,
      100 + 680 * a - 103 * i,
      1,
      -0.32,
      () => {
        const g = c.createLinearGradient(0, 0, 382, 0)
        g.addColorStop(0, '#ffffffde')
        g.addColorStop(1, '#acbcff00')
        c.fillStyle = g
        c.fillRect(0, 0, 382, 2.2)
        star(0, 0, 13)
        radial(0, 0, 34, '#e5eeff', 0.65)
      },
      sin(PI * a),
    )
  }
  // Each star stays lit. The speaking portrait has a separate camera close-up.
  const titleOut = 1 - ease(t, 28.37, 0.9)
  local(
    1290 - 330 * (1 - ease(t, 1, 1.08)),
    183 + 301 * (1 - ease(t, 1, 1.08)),
    1.36 - 0.36 * ease(t, 1, 1.08),
    0,
    () => {
      txt(
        'E I G H T    L I G H T S',
        0,
        -70,
        24,
        cream,
        0,
        'bold @px Georgia,serif',
      )
      txt('八色星光・全員集結', 0, 0, 64, '#fff', 6)
      for (const k of [-1, 1]) {
        ring(
          0,
          -4,
          408,
          85,
          -0.08,
          '#ffdef3ad',
          1.6,
          k === 1 ? 0 : PI,
          k === 1 ? 2.29 : PI + 2.29,
        )
        star(k * 359, 0, 32, cream, t * 0.3)
        star(k * 401, -32, 12)
      }
    },
    titleOut * ease(t, 0.1, 0.6),
  )
  for (let i = 0; i < 8; i++) {
    const s = t - arrival[i] + 0.39
    if (s < 0 || s > 5.35) continue
    const gain = ease(s, 0, 0.53) * (1 - ease(t, arrival[i + 1] - 0.42, 0.42))
    const h = (i === 7 ? 1585 : 1740) + 65 * s
    local(
      380 - 285 * (1 - ease(s, 0, 0.64)) + s * 14,
      36 + 12 * sin(t * 1.7),
      1,
      0,
      () => {
        radial(0, 395, 526, colors[i], 0.85)
        for (let j = 0; j < 3; j++)
          ring(
            0,
            388,
            326 + j * 20,
            326 + j * 20,
            0,
            '#ffffffa6',
            2,
            t + j * 2,
            t + j * 2 + 4.65,
          )
        for (let j = 0; j < 18; j++) {
          const a = t * 0.29 + (j * tau) / 18
          star(
            360 * cos(a),
            388 + 360 * sin(a),
            12 + 10 * sin(j + t * 2),
            cream,
            a,
          )
        }
        portrait(i, 0, 0, h)
        const fade = c.createLinearGradient(0, 605, 0, 1060)
        fade.addColorStop(0, '#28114700')
        fade.addColorStop(0.74, '#281147ed')
        c.fillStyle = fade
        for (let j = 0; j < 44; j++) {
          c.save()
          c.globalAlpha *= 1 - ease(j, 24, 19)
          c.fillRect(-880 + j * 40, 605, 40, 475)
          c.restore()
        }
        local(
          0,
          745,
          1,
          -0.055,
          () => {
            for (let j = 0; j < names[i].length; j++) {
              const p = ease(s, 0.21 + 0.045 * j, 0.34)
              local(
                (j - (names[i].length - 1) / 2) * 105,
                35 * (1 - p),
                p,
                0,
                () => txt(names[i][j], 0, 0, 97, '#fff', 12),
                p,
              )
            }
            ring(0, 63, 274, 13, 0, colors[i], 3, 0, PI)
            star(0, 76, 19, cream)
          },
          1,
        )
      },
      gain * titleOut,
    )
  }
  // Camera moves into the constellation, then dollies out with the eight members.
  const zoom = 1 + 0.117 * assemble * (1 - pull)
  local(960, 510, zoom, 0, () => {
    c.translate(-960, -510)
    for (const [slot, i] of order.entries()) {
      const s = t - arrival[i] + 0.23
      const back = slot < 4,
        j = slot % 4
      const x = lerp(
        875 + j * 271,
        back ? 358 + j * 407 : 277 + j * 451,
        assemble,
      )
      const y = lerp(
        (back ? 416 : 726) + 9 * sin(t * 1.57 + i),
        back ? 286 : 625,
        assemble,
      )
      const reveal = ease(s, 0, 0.53),
        radius = 117
      const r = radius + assemble ** 3 * 930
      const base = colors[i]
      local(
        x,
        y,
        1,
        0,
        () => {
          c.setLineDash([3, 14])
          ring(0, 0, radius, radius, t * 0.24, base, 2.5)
          c.setLineDash([])
          star(0, 0, 17 + 4 * sin(t * 3 + i), base, t * 0.31)
        },
        ease(t, 1.55 + slot * 0.055, 0.56) * (1 - reveal),
      )
      if (s < 0) continue
      local(
        x,
        y,
        reveal + 0.08 * sin(reveal * PI),
        0,
        () => {
          radial(0, 0, 232 + 105 * assemble, base, 0.67)
          local(
            0,
            0,
            1,
            0,
            () => {
              c.fillStyle = night
              c.beginPath()
              c.arc(0, 0, radius, 0, tau)
              c.fill()
              radial(0, 10, 148, base, 0.91)
              ring(0, 0, radius + 9, radius + 9, t * 0.45, cream, 2, 0.22, 5.45)
              ring(0, 0, radius, radius, 0, '#fff', 5)
              star(88, -90, 19, cream)
            },
            1 - assemble,
          )
          c.save()
          if (assemble < 0.999) {
            c.beginPath()
            c.arc(0, 0, r, 0, tau)
            c.clip()
          }
          const h = lerp(
            i === 7 ? 585 : 657,
            (back ? 1115 : 1250) + (i === 6 ? 84 : 0),
            assemble,
          )
          const destY =
            (back ? 108 : 456) +
            (i === 7 ? -47 : 0) +
            (i === 3 ? 17 : 0) +
            5 * sin(i + t * 1.7)
          portrait(i, 0, lerp(-eye[i] * h + 5, destY - y, assemble), h)
          c.restore()
          for (let b = 0; b < 14; b++) {
            const a = b * 2.4 + s * 0.34,
              q = 145 + 86 * s
            star(q * cos(a), q * sin(a), 21 * (1 - ease(s, 0.19, 0.8)), base, a)
          }
        },
        reveal,
      )
    }
  })
  const curtain = ease(t, 28.6, 1.64)
  local(
    0,
    0,
    1,
    0,
    () => {
      const g = c.createLinearGradient(0, 773, 0, 1080)
      g.addColorStop(0, '#21114000')
      g.addColorStop(0.53, '#22104ff5')
      g.addColorStop(1, '#100938')
      c.fillStyle = g
      c.fillRect(0, 773, 1920, 320)
      for (let i = 0; i < 8; i++) {
        c.beginPath()
        c.moveTo(-45, 742 + i * 17)
        c.bezierCurveTo(
          420,
          1030 + 89 * sin(t + i * 0.65),
          1400,
          1000 + 100 * cos(t + i * 0.65),
          1970,
          719 + i * 17,
        )
        c.lineWidth = i % 2 ? 2 : 4
        c.strokeStyle = colors[i] + '88'
        c.stroke()
      }
    },
    curtain,
  )
  // Follow the eight lights into a common focus before the logo resolves.
  if (t > 29.25 && t < 31.45) {
    const q = ease(t, 29.25, 1.74)
    for (let i = 0; i < 8; i++) {
      const a = (i * PI) / 4 + 0.13 + q * 0.43
      const x = 1080 * (1 - q)
      local(
        960,
        512,
        1,
        a,
        () => {
          const ink = c.createLinearGradient(x, 0, x + 352, 0)
          ink.addColorStop(0, colors[i])
          ink.addColorStop(1, colors[i] + '00')
          c.beginPath()
          c.moveTo(x, 0)
          c.quadraticCurveTo(x + 124, 12, x + 352, -124)
          c.lineWidth = 6
          c.strokeStyle = ink
          c.stroke()
          radial(x, 0, 104, colors[i], 0.9)
          star(x, 0, 44, cream)
        },
        ease(t, 29.25, 0.4) * (1 - ease(t, 30.95, 0.5)),
      )
    }
  }
  const burst = ease(t, 30.6, 1)
  for (let j = 0; j < 96 && burst > 0; j++) {
    const d = (t - 30.6) * (62 + rnd(j + 43) * 105)
    const x = 960 + (j % 2 ? 1 : -1) * (180 + rnd(j) * 811 + 48 * sin(j + t))
    const y = ((d + 1420 * rnd(j + 23)) % 1430) - 240
    local(
      x,
      y,
      1,
      j + t * 1.23,
      () => {
        c.fillStyle = colors[j % 8]
        c.fillRect(-4, -10, 8 * cos(t * 2 + j), 21)
      },
      burst * 0.88,
    )
  }
  radial(960, 566, 1168, '#fff3ff', 0.85 * exp(-(((t - 30.93) / 0.47) ** 2)))
  const logoIn = ease(t, 30.75, 0.89)
  local(
    960,
    108,
    0.293 * logoIn,
    0.055,
    () => {
      radial(0, 0, 732, '#150a4e', 1)
      emblem(c, t, 0, 0, 1)
    },
    logoIn,
  )
  const words = ['我們是——', '奈語宇俱樂部！', '一起創造無限可能！']
  for (let i = 0; i < 3; i++) {
    const s = t - arrival[8 + i] + 0.08
    const p =
      ease(s, 0, 0.42) *
      (i === 2 ? 1 : 1 - ease(t, arrival[9 + i] - 0.29, 0.26))
    if (p > 0)
      local(
        960,
        930 + 31 * (1 - p),
        0.88 + 0.12 * p,
        0,
        () => {
          txt(words[i], 0, 0, i === 2 ? 79 : 88, '#fff', 12)
          for (const k of [-1, 1])
            star(
              k * (words[i].length * 41 + 47),
              0,
              26 + 6 * cos(3 * t),
              cream,
              t * 0.69,
            )
        },
        p,
      )
  }
  local(
    960,
    930,
    1,
    0,
    () => {
      txt('NAGOU UNIVERSE CLUB', 0, -79, 30, cream, 5, '700 @px Fredoka')
      txt(
        'Eight Lights, Infinite Possibilities.',
        0,
        76,
        37,
        '#fff2cb',
        5,
        'italic @px Georgia,serif',
      )
    },
    ease(t, 33.82, 0.91),
  )
  c.fillStyle = 'rgba(11,6,34,' + ease(t, 39.17, 1.29) + ')'
  c.fillRect(0, 0, 1920, 1080)
}
