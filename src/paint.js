import { cuts, cues } from './timeline.js'
const W = 1920,
  H = 1080,
  pi = Math.PI,
  tau = 2 * pi,
  { sin, cos, pow } = Math
const white = '#fffefd',
  night = '#493283',
  violet = '#8753dd',
  blue = '#458de3',
  mint = '#7af6ff',
  pink = '#ff98cf',
  gold = '#ffe392'
const clamp = (x) => Math.max(0, Math.min(1, x))
const ramp = (s, d = 0, l = 1) => clamp((s - d) / l)
const ease = (s, d = 0, l = 1) => 1 - (1 - ramp(s, d, l)) ** 4
const smooth = (s, d = 0, l = 1) => 0.5 - 0.5 * cos(pi * ramp(s, d, l))
function pop(s, d = 0, l = 0.8) {
  let p = ramp(s, d, l)
  return 1 - cos(p * 10) * (1 - p) ** 4
}
let c, t, im
function group(x, y, r, k, draw, opacity = 1) {
  if (k <= 0 || opacity <= 0) return
  c.save()
  c.translate(x, y)
  c.rotate(r)
  c.scale(k, k)
  c.globalAlpha *= clamp(opacity)
  draw()
  c.restore()
}
function style(f, b, w) {
  if (b) {
    c.strokeStyle = b
    c.lineWidth = w
    c.stroke()
  }
  if (f) {
    c.fillStyle = f
    c.fill()
  }
}
function path(d, f, b, w) {
  let p = new Path2D(d)
  if (b) {
    c.strokeStyle = b
    c.lineWidth = w
    c.stroke(p)
  }
  if (f) {
    c.fillStyle = f
    c.fill(p)
  }
}
function box(x, y, w, h, r, f, b, l) {
  c.beginPath()
  c.roundRect(x, y, w, h, r)
  style(f, b, l)
}
function oval(x, y, a, b, f, s, w) {
  c.beginPath()
  c.ellipse(x, y, a, b, 0, 0, tau)
  style(f, s, w)
}
function circle(x, y, a, ...args) {
  oval(x, y, a, a, ...args)
}
function grad(x, y, X, Y, ...colors) {
  let g = c.createLinearGradient(x, y, X, Y)
  colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v))
  return g
}
function halo(x, y, r, col) {
  let g = c.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, col)
  g.addColorStop(1, col.slice(0, 7) + '00')
  circle(x, y, r, g)
}
function label(str, x, y, size, f = white, b, w = 0, en = false) {
  c.font = en
    ? '700 ' + size + 'px Fredoka'
    : '900 ' + size + 'px "Noto Sans TC"'
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  if (b) {
    c.lineWidth = w
    c.strokeStyle = b
    c.strokeText(str, x, y)
  }
  if (f) {
    c.fillStyle = f
    c.fillText(str, x, y)
  }
}
const latin = (text, x, y, size, f, b, w) =>
  label(text, x, y, size, f, b, w, true)
function glint(x, y, a, col = white, r = 0) {
  group(x, y, r, a / 50, () =>
    path('M0 -62 Q5 -6 49 0 Q5 6 0 62 Q-5 6 -49 0 Q-5 -6 0 -62Z', col),
  )
}
function star(x, y, a, r = 0, col = gold, b = white) {
  group(x, y, r, a / 50, () =>
    path(
      'M-7 -43 Q0 -57 7 -43 L18 -20 L43 -16 Q59 -13 47 -2 L28 16 L32 41 Q35 55 22 48 L0 36 L-22 48 Q-35 55 -32 41 L-28 16 L-47 -2 Q-59 -13 -43 -16 L-18 -20Z',
      col,
      b,
      9,
    ),
  )
}
function paw(x, y, k, r, f = white) {
  group(x, y, r, k, () => {
    path(
      'M0 -4 C-14 -5 -34 19 -24 27 Q-18 34 -7 30 Q0 27 7 30 Q18 34 24 27 C34 19 14 -5 0 -4',
      f,
    )
    for (const a of [-1, 1]) {
      oval(a * 10, -19, 8, 12, f)
      group(a * 29, -5, a * 0.5, 1, () => oval(0, 0, 7, 10, f))
    }
  })
}
function trail(s, x, y, angle, n, col) {
  group(x, y, angle, 1, () => {
    for (let i = 0; i < n; i++)
      paw(
        i * 107,
        (-1) ** i * 30,
        1.04 * pop(s, i * 0.134, 0.46) * (1 - ramp(s, i * 0.134 + 1.3, 0.48)),
        1.55 + 0.22 * sin(i * 4),
        col,
      )
  })
}
function burst(x, y, s, a) {
  if (s < 0 || s > 1.4) return
  for (let i = 0; i < 28; i++) {
    let h = (tau * i) / 28,
      r = (0.5 + (0.5 * (i % 4)) / 3) * a * ease(s, 0, 1.5)
    glint(
      x + r * cos(h),
      y + r * sin(h),
      (14 + (i % 5) * 6) * sin(pi * ramp(s, 0, 1.4)),
      [white, mint, gold, pink][i % 4],
      i + s,
    )
  }
}
function orbit(x, y, a, b, rot, s) {
  group(x, y, rot, 1, () => {
    oval(0, 0, a, b, null, '#ffffff96', 2)
    for (let i = 0; i < 4; i++) {
      let u = s + (i * pi) / 2
      glint(a * cos(u), b * sin(u), i ? 16 : 31, i ? white : gold, -rot)
    }
  })
}
function clouds(s, y, f, phase) {
  group(-((s * 32 + phase) % 260) - 120, y, 0, 1, () => {
    c.beginPath()
    c.moveTo(0, 400)
    for (let j = 0; j < 11; j++) {
      let X = j * 260
      c.lineTo(X, 0)
      c.bezierCurveTo(X + 10, -135, X + 178, -143, X + 190, -40)
      c.quadraticCurveTo(X + 246, -65, X + 260, 0)
    }
    c.lineTo(2810, 400)
    c.closePath()
    style(f, '#ffffffaa', 6)
  })
}
function sky(mode) {
  const light = mode === 2,
    sea = mode === 3
  c.fillStyle = light
    ? grad(0, 0, W, H, '#8ddaef', '#c4bdff', '#ffcee7')
    : sea
      ? grad(0, 0, W, H, '#412994', '#7662d9', '#64c9f5')
      : grad(0, 0, 420, H, '#322577', '#7149cd', '#ac85fc', '#75ddfa')
  c.fillRect(0, 0, W, H)
  halo(300 + 175 * sin(t * 0.6), 450, 810, light ? '#fff8efcf' : '#ee87ff91')
  halo(1560, 250 + 100 * cos(t), 780, '#6cefff90')
  if (light) {
    group(950, 550, -0.21, 1, () => {
      for (let i = -19; i <= 19; i++) {
        box(i * 78 + ((t * 21) % 78), -900, 36, 1800, 0, '#ffffff21')
        box(-1300, i * 78, 2600, 36, 0, '#ffffff21')
      }
    })
  } else {
    for (let i = 0; i < 8; i++) {
      let p = (t * 0.23 + i * 0.142) % 1
      group(
        2210 - p * 2500,
        ((i * 343) % 890) + p * 670 - 310,
        -0.29,
        1,
        () => {
          box(0, 0, 370, 3, 2, grad(0, 0, 370, 0, white, '#ffffff00'))
          glint(0, 0, 10, white, 0.29)
        },
        sin(pi * p),
      )
    }
  }
  for (let j = 0; j < 3; j++)
    group(
      960,
      540 + 235 * sin(0.64 * t + j * 3),
      -0.25 + 0.09 * sin(t * 0.52 + j),
      1,
      () => {
        const y = 155 * sin(0.73 * t + j)
        path(
          'M-1300 0 Q-520 ' +
            (600 + y) +
            ' 0 0 T1300 0 L1300 145 Q480 ' +
            (-480 + y) +
            ' 0 30 T-1300 130Z',
          grad(
            0,
            -340,
            0,
            355,
            '#96ffff00',
            j === 1 ? '#ffceed50' : '#b2ffff50',
            '#ffffff00',
          ),
          '#fff6',
          2,
        )
      },
    )
  for (let i = 0; i < 170; i++) {
    let x = ((i * 127.37 + t * (8 + (i % 3) * 8)) % 1980) - 30,
      y = ((i * i * 5.49 + 1500 - t * (12 + (i % 5) * 4)) % 1160) - 40
    let a = 0.6 + 0.4 * sin(i * 71 + t * (2 + (i % 3)))
    if (i % 5 === 0)
      glint(x, y, (8 + (i % 21)) * a, i % 2 ? white : gold, 0.2 * sin(t + i))
    else circle(x, y, 1 + (i % 6) * a, i % 3 ? '#ffffffaa' : '#fff6')
  }
  clouds(t, 1020, '#e2ccff9c', 70)
  clouds(-t, 1115, '#fffdeed9', 45)
}
function seal(x, y, k) {
  group(x, y, 0, k, () => {
    for (let a of [-1, 1])
      group(0, 0, 0, 1, () => {
        c.scale(a, 1)
        path(
          'M74 0 Q123 -1 175 -46 Q170 -6 131 6 Q151 8 164 3 Q147 31 116 28 L132 37 Q101 51 73 29Z',
          white,
          '#ae99f5',
          5,
        )
      })
    path(
      'M-66 -6 Q-93 -104 -74 -99 Q-41 -89 -22 -63 Q0 -70 22 -63 Q41 -89 74 -99 Q93 -104 66 -6 L85 11 Q0 97 -85 11Z',
      white,
      violet,
      15,
    )
    for (let a of [-1, 1]) {
      group(a * 53, -51, a * 0.45, 1, () => path('M-13 5 L0 -28 L12 7Z', pink))
      group(a * 32, 1, 0, 1, () => path('M-14 2 Q0 -17 14 2', null, night, 6))
    }
    oval(0, 13, 8, 5, night)
    glint(0, -32, 17, gold)
  })
}
function banner(txt, x, y, w, k, color = violet) {
  group(x, y, 0, k, () => {
    for (let a of [-1, 1])
      group((a * w) / 2, 17, 0, 1, () => {
        c.scale(a, 1)
        path('M-30 -30 L66 -30 L44 2 L68 35 L-30 35Z', color, white, 8)
        path('M-30 12 L0 12 L-30 35Z', night)
      })
    box(
      -w / 2,
      -34,
      w,
      68,
      10,
      grad(-w / 2, 0, w / 2, 0, color, '#a36ae5', color),
      white,
      9,
    )
    latin(txt, 0, 1, 32, white)
    glint(-w / 2 + 36, 0, 13, gold)
    glint(w / 2 - 36, 0, 13, gold)
  })
}
function title(txt, x, y, size, s, rot = -0.065) {
  group(x, y, rot, 1, () => {
    const parts = [...txt].map((a, i) => [
      a,
      (i - (txt.length - 1) / 2) * size * 1.015,
      10 * sin(i * 2.5 + t * 3.2),
      pop(s, i * 0.079, 0.85),
      i,
    ])
    for (let layer = 0; layer < 3; layer++)
      for (let [a, X, Y, k, i] of parts)
        group(X, Y, (i % 2 ? 1 : -1) * 0.065 + (k - 1) * 0.32, k, () => {
          const fill = grad(
            0,
            -size * 0.44,
            0,
            size * 0.45,
            ...(i % 3 === 1
              ? ['#62e9f4', '#498ae6', '#5659cb']
              : i % 3 === 2
                ? ['#ffa8d3', '#da70d6', '#9750ca']
                : ['#bb88ff', '#9057df', '#6437c2']),
          )
          if (!layer)
            label(a, 0, size * 0.069, size, night, '#573197', size * 0.222)
          if (layer === 1) label(a, 0, 0, size, white, white, size * 0.194)
          if (layer === 2) label(a, 0, 0, size, fill, fill, size * 0.014)
        })
  })
}
function logo(x, y, k, s, onSky = false) {
  group(x, y, -0.055, k, () => {
    if (im.logo) {
      portrait('logo', 0, -280, 560)
      return
    }
    group(0,0,0,pop(s,0,1.1),()=>{
      if (!onSky) box(-512,-290,1024,580,92,'#fffffffa','#ddc9ff',9)
      path('M-294 -28 Q-35 -180 270 -97 M-236 210 Q0 310 234 166',null,'#905cb6',4)
      path('M0 -245 Q50 -141 101 -100 Q42 -42 0 14 Q-42 -42 -101 -100 Q-50 -141 0 -245Z',white,'#7444ca',12)
      path('M0 -200 L70 -100 L0 7 L-70 -100Z',white,'#7444ca',7)
      group(0,-100,0,1,()=>{glint(0,0,66,'#9555cd');glint(0,0,34+9*sin(t*5),'#debfff')})
      for(const [i,ch] of [...'奈語宇俱樂部'].entries()){
        c.font='400 130px "Noto Sans CJK TC", sans-serif'
        c.textAlign='center';c.textBaseline='middle';c.fillStyle=onSky ? white : "#222025"
        c.fillText(ch,(i-2.5)*152,59)
      }
      glint(-298,181,24,'#988cce');glint(328,-82,21,'#a884dc')
      for(const [X,Y] of [[-216,169],[289,158],[292,-44]])circle(X,Y,6,'#9461b9')
    })
  })
}
function intro(s) {
  orbit(960, 527, 782, 337, -0.24, t)
  orbit(960, 527, 795, 341, 0.17, -t * 0.6)
  halo(960, 530, 570, '#fff9ff88')
  trail(s, -90, 898, -0.37, 12, white)
  trail(s - 1.8, 1260, 719, -0.52, 8, '#fff9')
  group(960, 530, s * 0.2, 1, () => {
    c.setLineDash([4, 20])
    circle(0, 0, 428 + 32 * sin(s * 2), null, '#ffffff83', 4)
    c.setLineDash([])
  })
  logo(
    960,
    552 + 10 * sin(3 * s),
    pop(s, 0.26, 1.45) * (1 + 0.044 * s),
    s - 0.26,
  )
  burst(960, 529, s - 0.44, 1010)
}
function portrait(id, x, y, h, rot = 0) {
  const img = im[id],
    w = (h * img.width) / img.height
  group(x, y + h * 0.23, rot, 1, () =>
    c.drawImage(img, -w / 2, -h * 0.23, w, h),
  )
}
function medallion(x, y, r, color) {
  group(x, y, t * 0.15, r / 480, () => {
    circle(0, 0, 480, '#fff3', '#fffc', 4)
    circle(0, 0, 452, color, '#fff8', 14)
    c.setLineDash([3, 23])
    circle(0, 0, 466, null, white, 5)
    c.setLineDash([])
    for (let i = 0; i < 10; i++) {
      let a = (tau * i) / 10
      glint(480 * cos(a), 480 * sin(a), i % 2 ? 28 : 18, i % 2 ? gold : mint)
    }
  })
}
function tag(text, x, y, k, color = violet) {
  group(x, y, -0.06, k, () => {
    const w = 66 * text.length + 122
    box(-w / 2, -46, w, 92, 46, white, color, 8)
    paw(-w / 2 + 56, -2, 0.8, -0.22, color)
    label(text, 34, 0, 61, color)
  })
}
function debut(s) {
  const zoom = ease(s, 0.24, 1.75),
    rise = smooth(s, 5.5, 2.38)
  let x = 1380 + sin(s * 1.63) * 20 + 150 * (1 - zoom),
    h = 2640 - 930 * zoom + rise * 330 + sin(1.7 * s) * 38
  medallion(1440, 593, 578, '#b7ffff52')
  orbit(1430, 545, 665, 367, -0.91, t)
  trail(s - 3.8, 35, 278, -0.25, 8, '#fff9')
  portrait(
    'yu',
    x,
    56 - (h - 1710) * 0.225 + 100 * (1 - pop(s, 0, 0.86)),
    h,
    0.022 * sin(s * 2),
  )
  group(562, 478 + 14 * sin(s * 2), -0.046, 1, () => {
    banner('H E L L O  !', 0, -215, pop(s, 0.21) * 355, pop(s, 0.22), blue)
    title('妮依奈珍羽', 0, -12, 181, s - 1.57, 0)
    tag('奈羽', 3, 201, pop(s, 4.38))
    if (s < 1.83)
      group(0, 0, 0.02, pop(s, 0.2) * (1 - ramp(s, 1.53, 0.28)), () => {
        paw(0, 0, 3.5, -0.15)
        glint(-220, 0, 60, gold)
        glint(220, 0, 60, gold)
      })
  })
  burst(530, 468, s - 1.62, 570)
  burst(562, 680, s - 4.38, 340)
  star(139, 684 + 22 * sin(3 * t), 48, t * 0.62)
  star(966, 256, 37, -t * 0.45, pink)
}
function charm(i, x, y, k) {
  group(x, y, 0.1 * sin(t * 3 + i), k, () => {
    circle(0, 0, 84, white, '#b895ee', 6)
    circle(0, 0, 74, ['#b1eefe', '#ffdaed', '#ffeaae'][i])
    if (i === 0) {
      path(
        'M-45 -15 Q-39 -40 -15 -31 Q0 -26 15 -31 Q39 -40 45 -15 L56 27 Q51 47 33 34 L19 17 L-19 17 L-33 34 Q-51 47 -56 27Z',
        white,
        night,
        6,
      )
      path('M-36 -6H-12 M-24 -18V6', null, violet, 8)
      circle(20, 1, 6, pink)
      circle(32, -11, 6, blue)
    } else if (i === 1) {
      path(
        'M0 36 Q-19 18 -47 22 V-36 Q-15 -37 0 -22 Q15 -37 47 -36 V22 Q19 18 0 36Z M0 36V-22',
        white,
        night,
        6,
      )
      path('M-33 -20L-14 -14M-33 -5L-14 1', null, violet, 4)
      glint(25, -8, 17, pink)
    } else {
      circle(0, 0, 48, white, night, 6)
      group(0, 0, 0.65 + sin(t * 3) * 0.25, 1, () => {
        path('M0 -42L15 0H-15Z', '#fc79ad')
        path('M0 42L15 0H-15Z', blue)
        circle(0, 0, 7, night)
      })
    }
    box(-57, 56, 114, 46, 23, [blue, '#de67ad', violet][i], white, 5)
    label(['遊戲', '故事', '冒險'][i], 0, 78, 32)
  })
}
function facts(rows, x, y, s, delay) {
  rows.forEach(([key, value], i) => {
    let q = pop(s, delay + i * 0.44, 0.81)
    group(
      x + (1 - q) * 340,
      y + 111 * i,
      0,
      1,
      () => {
        box(-333, -43, 666, 86, 43, '#ffffffef', '#d5b8fd', 5)
        box(-324, -35, 245, 70, 35, i % 2 ? blue : violet)
        label(key, -201, 0, 39)
        label(value, 106, -1, 52, night)
        glint(281, 0, 15, i % 2 ? pink : gold)
      },
      q,
    )
  })
}
function bio(s) {
  let a = smooth(s, 3.6, 2.1),
    b = smooth(s, 8, 2)
  let x = 468 + 23 * sin(s * 1.7),
    h = 1000 + a * 496 + b * 470
  medallion(450, 513, 456, '#9573ec80')
  orbit(444, 518, 527, 325, 0.88, t)
  trail(s - 6.4, 57, 756, -0.83, 9, '#fff9')
  portrait(
    'yu',
    x,
    43 - 82 * b + 10 * sin(s * 3),
    h,
    -0.026 + 0.02 * cos(t * 2),
  )
  group(1322, 490 + 6 * sin(t * 2), -0.047, pop(s, 0, 0.94), () => {
    box(-431, -393, 862, 792, 68, '#8f68c955')
    box(-431, -414, 862, 800, 68, '#fff7fded', white, 16)
    c.setLineDash([10, 15])
    box(-413, -396, 826, 764, 51, null, '#bc98ea', 4)
    c.setLineDash([])
    banner('P R O F I L E    0 1', 0, -395, 464, 1)
    title('妮依奈珍羽', 0, -295, 86, s - 0.24, 0)
    group(0, -222, 0, pop(s, 0.65), () => label('簡稱：奈羽', 0, 0, 32, night))
    facts(
      [
        ['年齡', '16 歲'],
        ['身高', '154 cm'],
        ['生日', '7 月 9 日'],
        ['粉絲名稱', '奈羽小狐狸'],
      ],
      0,
      -149,
      s,
      0.52,
    )
    for (let i = 0; i < 3; i++)
      charm(
        i,
        (i - 1) * 234,
        293 + 9 * sin(t * 3 + i),
        pop(s, [0.94, 2.14, 4.76][i]) *
          (1 + 0.13 * sin(pi * ramp(s, 6.4 + i * 0.22, 0.7))),
      )
  })
  star(885, 214, 45, 0.46 * sin(t))
  star(1776, 730, 54, t * 0.5)
}
function second(s) {
  const u = s - 6.53,
    p = smooth(u, -0.85, 1.1),
    x = 1392 - 428 * p + 16 * sin(s * 2)
  medallion(x, 528, 503 + 35 * sin(t * 1.6), '#c29fff69')
  orbit(x, 536, 620, 359, 0.93, t)
  group(531 - 1120 * p, 458, 0.037, 1, () => {
    banner('P R O F I L E    0 2', 0, -280, 461, pop(s, 0.13), blue)
    title('奈維狸', 0, -104, 168, s - 0.25, 0)
    facts(
      [
        ['人類年齡', '15 歲'],
        ['身高', '145 cm'],
        ['實際年齡', '965 歲'],
      ],
      0,
      90,
      s,
      1.55,
    )
  })
  const flick = smooth(u, -0.31, 0.68),
    radius = flick * 975
  if (flick < 1) {
    c.save()
    c.beginPath()
    c.rect(0, 0, W, H)
    c.arc(x, 477, radius, 0, tau)
    c.clip('evenodd')
    portrait(
      'li',
      x,
      40 + 125 * (1 - pop(s)) - 0.13 * (1 - ease(s, 0, 1.2)) * 740,
      1570 + 740 * (1 - ease(s, 0, 1.2)) + 90 * sin(t * 1.3) - 518 * p,
      0.023 * sin(s * 2),
    )
    c.restore()
  }
  if (flick > 0) {
    c.save()
    c.beginPath()
    circle(x, 477, radius)
    c.clip()
    const h = 855 + 112 * pop(u, 0, 0.9) + 45 * sin(u * 3)
    portrait(
      'fox',
      x + 39,
      518 - h * 0.46 + 12 * cos(u * 4),
      h,
      0.038 * sin(3 * u),
    )
    c.restore()
    if (flick < 1) {
      circle(x, 477, radius, null, '#fff9', 95)
      circle(x, 477, radius, null, white, 33)
    }
  }
  if (u > -0.9 && u < 1.7) {
    group(
      x,
      477,
      t * 2,
      1,
      () => {
        for (let i = 0; i < 18; i++)
          group(0, 0, (i * tau) / 18, 1, () => {
            path('M0 0L-42 -1340 L42 -1340Z', '#fff6')
          })
      },
      sin(pi * ramp(u, -0.9, 2.6)),
    )
    halo(
      x,
      477,
      1300,
      '#fffaff' +
        Math.floor(255 * (1 - smooth(Math.abs(u), 0, 0.52)))
          .toString(16)
          .padStart(2, '0'),
    )
  }
  if (u > 0) {
    title('白色', 427, 385, 177, u - 0.23, -0.12)
    title('小狐狸', 1500, 644, 167, u - 0.53, 0.12)
    banner('F O X    F O R M', 454, 597, 422, pop(u, 0.82))
    trail(u - 1, 1218, 356, -0.26, 7, white)
    trail(u - 2.2, 120, 898, -0.35, 6, white)
  }
  burst(x, 495, u - 0.07, 1190)
  star(1618, 215 + 20 * sin(t * 3), 49, t * 0.5)
  star(122, 785, 41, t * 0.64, pink)
}
function duo(s) {
  const jump = sin(pi * ramp(s, 5.35, 0.6))
  const z = smooth(s, 1.88, 2.3),
    go = smooth(s, 6.24, 0.78)
  const h = 940 + 851 * z + 450 * go
  medallion(981, 553, 645, '#ffb2fa42')
  orbit(960, 502, 901, 320, -0.17, t)
  orbit(960, 502, 894, 388, 0.24, -t * 0.62)
  let a = pop(s, 0.01, 1.2),
    b = pop(s, 0.24, 1.15)
  portrait(
    'yu',
    536 - 813 * (1 - a) - 55 * z,
    49 + 14 * sin(t * 2) - 64 * go - 22 * z,
    h,
    -0.058 + 0.02 * sin(s * 3),
  )
  portrait(
    'li',
    1380 + 890 * (1 - b) + 50 * z,
    92 + 11 * cos(t * 3) - 59 * go - 27 * z - 47 * jump,
    h * 0.945,
    0.04 + 0.016 * cos(s * 3),
  )
  trail(s - 1.3, -5, 835, -1.23, 8, white)
  trail(s - 2.8, 1900, 154, 1.82, 8, white)
  logo(
    960,
    749 + 8 * sin(s * 3),
    0.61 * pop(s, 0.95, 1.11) * (1 + 0.15 * jump),
    s - 0.95,
  )
  burst(960, 734, s - 1.1, 810)
  burst(1370, 344, s - 5.38, 646)
  for (let j = 0; j < 14; j++)
    star(
      j % 2 ? 1735 + 110 * sin(35 * j + t) : 163 + 110 * cos(35 * j + t),
      ((((j * 317 + 1250 - t * 52) % 1250) + 1250) % 1250) - 85,
      15 + j * 2,
      t + j,
      [gold, mint, pink][j % 3],
    )
}
function foxDash(s) {
  const p = smooth(s, 0.12, 2.15)
  group(-160 + 2250*p, 890 - 890*p - 90*sin(pi*p), -0.32 + 0.15*cos(6*pi*p), 1.15, () => {
    path('M-34 4 Q-99 34 -127 -54 Q-102 -37 -71 -41 Q-43 -41 -27 -14 C-6 -27 10 -9 31 -24 L32 -56 L50 -43 L68 -64 L66 -32 L89 -21 Q81 -7 57 -6 L90 9 Q95 18 83 18 L39 10 Q7 26 -16 16 L-60 39 Q-72 40 -66 29 L-42 10Z', white)
    glint(51,-23,5,violet)
  })
}
function ending(s) {
  let p = smooth(s, 0, 2.23)
  orbit(960, 540, 740, 280, -0.42, t * 1.5)
  trail(s, 90, 900, -0.42, 18, white)
  foxDash(s)
  group(-291 + 2580 * p, 900 - 806 * p + 92 * sin(t * 3), -0.31, 1, () => {
    for (let i = 0; i < 5; i++)
      group(0, 0, (i - 2) * 0.035, 1, () => {
        path(
          'M0 0 Q-400 -198 -918 0 T-2370 0 L-2370 294 Q-1490 -110 -918 78 Q-400 -167 0 0',
          grad(-2200, 0, 0, 0, '#fff0', [pink, mint, white, gold, white][i]),
          '#fffa',
          3,
        )
      })
    glint(0, 0, 91, white, t)
    halo(0, 0, 258, '#ffffffed')
  })
  group(960, 534, t * 0.53, 1, () =>
    glint(0, 0, 132 * pop(s, 1.7, 1.3) + 2100 * smooth(s, 2.85, 1.35), white),
  )
  burst(960, 528, s - 1.76, 990)
  halo(960, 540, 90 + 2400 * smooth(s, 2.4, 1.6), '#ffffffff')
  group(0, 0, 0, 1, () => box(0, 0, W, H, 0, '#fffdff'), smooth(s, 2.9, 0.93))
}
function wipe(d) {
  if (Math.abs(d) > 0.61) return
  let x = -1500 + 4920 * smooth(d, -0.61, 1.22)
  group(x, 540, 0.32, 1, () => {
    for (let [a, w, color] of [
      [0, 2320, '#fff9'],
      [0, 2200, mint],
      [0, 2040, white],
      [0, 1840, grad(-920, 0, 920, 0, '#ffafdb', '#ad8af9', '#88e6ff')],
    ]) {
      box(a - w / 2, -1300, w, 2600, 0, color)
    }
    for (let j = -3; j <= 3; j++)
      for (let i = -3; i <= 3; i++) {
        let y = j * 202 + (i % 2) * 89 - d * 360
        if ((j + i) % 2) paw(i * 243, y, 1.45, 0.42, '#ffffff9a')
        else glint(i * 243, y, 36, white)
      }
  })
}
function sub() {
  const cue = cues.find((a) => t >= a.start && t < a.end)
  if (!cue) return
  const { start, end, text, who } = cue
  const k = ease(t, start, 0.16),
    col = who === '奈羽' ? violet : blue,
    w = text.length * 49 + 249
  group(
    960,
    971 + 24 * (1 - k),
    0,
    1,
    () => {
      box(-w / 2, -49, w, 105, 54, '#47267870')
      box(-w / 2, -51, w, 98, 49, '#fffffffa', col, 6)
      box(-w / 2 + 11, -40, 163, 76, 38, col)
      label(who, -w / 2 + 92, -4, 36)
      label(text, 91, -5, 48, night)
    },
    Math.min(k, (end - t) * 16),
  )
}
export function paint(ctx, time, images, subtitles = true) {
  c = ctx
  t = time
  im = images
  c.lineCap = 'round'
  c.lineJoin = 'round'
  c.imageSmoothingQuality = 'high'
  const i = cuts.findLastIndex((v) => v <= t)
  sky(i)
  ;[intro, debut, bio, second, duo, ending][i](t - cuts[i])
  group(
    0,
    0,
    0,
    1,
    () => {
      box(30, 30, 1860, 1020, 58, null, '#ffffffaf', 3)
      for (const a of [0, 1])
        for (const b of [0, 1])
          group(a ? 1851 : 69, b ? 1011 : 69, (a - b) * 0.34, 1, () => {
            glint(0, 0, 27)
            glint(a ? -45 : 45, 0, 11, gold)
          })
    },
    1 - smooth(t, 43.6, 0.85),
  )
  if (subtitles) sub()
  cuts.slice(1, -1).forEach((x, i) => transition(t - x, i))
}
function transition(d, i) {
  if (Math.abs(d) > 0.65) return
  if (i === 0 || i === 2) {
    group(i ? 1920 : 0, i ? 1080 : 0, i ? pi : 0, 1, () => wipe(d))
    return
  }
  if (i === 4) {
    group(960, 540, -0.38, 1, () => {
      for (let j = 0; j < 5; j++) {
        let offset = (j - 2) * 98
        let y = 3500 * d + offset
        box(
          -1500,
          y - 185,
          3000,
          370,
          0,
          [mint, '#c49aff', pink, '#fffcef', white][j],
        )
        for (let n = 0; n < 11; n++)
          glint(-1100 + 222 * n + d * 270, y - 186, 39, n % 2 ? gold : white, t)
      }
    })
    group(
      0,
      0,
      0,
      1,
      () => box(0, 0, W, H, 0, white),
      1 - smooth(Math.abs(d), 0.05, 0.32),
    )
    return
  }
  let r = 1300 * (1 - smooth(Math.abs(d), 0, 0.6))
  if (r < 1) return
  group(960, 540, d * 2.4, 1, () => {
    circle(0, 0, r, white)
    circle(0, 0, r * 0.968, mint)
    circle(0, 0, r * 0.91, grad(0, -r, 0, r, '#9d79fc', '#f4b5ee'))
    c.setLineDash([8, 19])
    circle(0, 0, r * 0.865, null, white, 5)
    c.setLineDash([])
    for (let j = 0; j < 12; j++)
      group(0, 0, (tau * j) / 12, 1, () =>
        paw(0, -r * 0.67, 0.0018 * r, 0, white),
      )
    if (i === 3) star(0, 0, r * 0.42, -d * 2.2)
    else seal(0, 0, r / 460)
  })
}

// Render the same cleaned emblem over the ensemble sky, without the opening card.
export function emblem(ctx, time, x, y, k) {
  c = ctx
  t = time
  im = {}
  logo(x, y, k, 2, true)
}
