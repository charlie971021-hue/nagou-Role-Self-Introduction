import { paint as fox } from '../src/paint.js'
import { paint as sena } from '../sena/src/palace.js'
import { paint as bubu } from '../bubu/src/pop.js'
import { paint as kuro } from '../kuro/src/nocturne.js'
import { paint as rico } from '../rico/src/patisserie.js'
import { paint as moti } from '../moti/src/moon.js'
import { paint as yue } from '../yuemeng/src/storybook.js'
import { stage } from './finale.mjs'
import { colors, names, portraits, reels, cues, source } from './edit.mjs'
const painters = [fox, sena, bubu, kuro, rico, moti, yue]
function sparkle(c, x, y, r, a) {
  c.save()
  c.translate(x, y)
  c.rotate(a)
  c.scale(r, r)
  c.fillStyle = '#fffefa'
  c.fill(
    new Path2D(
      'M0 -1 Q.06 -.08 .85 0 Q.06 .08 0 1 Q-.06 .08 -.85 0 Q-.06 -.08 0 -1',
    ),
  )
  c.restore()
}
function bridge(c, d, i) {
  if (Math.abs(d) >= 0.63) return
  const v = 1 - Math.abs(d) / 0.63,
    k = v * v * (3 - 2 * v)
  const col = [colors[i], colors[i + 1] || '#927aff']
  if (d > 0) col.reverse()
  c.save()
  c.translate(960, 540)
  c.rotate(i % 2 ? -0.27 : 0.27)
  const y = (d < 0 ? 1 : -1) * (960 - 2000 * k)
  if (d > 0) c.scale(1, -1)
  const b = Math.abs(y) * (y < 0 ? -1 : 1) * (d < 0 ? 1 : -1)
  for (let j = 0; j < 4; j++) {
    const h = b + j * 68
    const g = c.createLinearGradient(-900, h, 880, h + 255)
    g.addColorStop(0, col[0])
    g.addColorStop(0.5, '#fffaff')
    g.addColorStop(1, col[1])
    c.fillStyle = [g, '#fff', g, '#fffaff'][j]
    c.beginPath()
    c.moveTo(-1300, h)
    c.bezierCurveTo(-320, h - 374, 200, h + 395, 1300, h - 65)
    c.lineTo(1300, 1600)
    c.lineTo(-1300, 1600)
    c.fill()
  }
  for (let j = 0; j < 22; j++) {
    const x = ((j * 371 + 3400 + d * 640) % 2350) - 1175
    sparkle(
      c,
      x,
      b - 60 + 125 * Math.sin(x / 370) - (j % 3) * 45,
      12 + (36 * (j % 5)) / 4,
      d * 3 + j,
    )
  }
  c.restore()
}
function subtitle(c, q, s) {
  const { speaker: i, text, start, end } = q
  const k = Math.min(1, (s - start) / 0.085, (end - s) / 0.066)
  c.save()
  c.globalAlpha = k
  c.translate(960, 977 + 8 * (1 - k))
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  const font = '900 44px "Noto Sans TC"'
  c.font = font
  const a = c.measureText(text).width + 64
  c.font = '900 30px "Noto Sans TC"'
  const b = c.measureText(names[i]).width + 57
  const x = -(a + b) / 2
  function pill(x, y, w, h, r, col) {
    c.beginPath()
    c.roundRect(x, y, w, h, r)
    c.fillStyle = col
    c.fill()
  }
  pill(x, -43, a + b, 86, 44, '#191530ed')
  c.lineWidth = 2
  c.strokeStyle = '#fff8'
  c.stroke()
  pill(x + 9, -34, b, 68, 36, colors[i])
  c.fillStyle = '#211839'
  c.fillText(names[i], x + 9 + b / 2, -1)
  c.fillStyle = '#fff'
  c.font = font
  c.fillText(text, x + b + 4 + a / 2, -2)
  c.restore()
}
const art = {}
export async function load() {
  await Promise.all(
    [...portraits, 'fox', 'hall', 'castle'].map(async (id) => {
      const dir = ['fox', 'yu', 'li'].includes(id)
        ? ''
        : (['hall', 'castle'].includes(id) ? 'sena' : id) + '/'
      const img = new Image()
      img.src = '/' + dir + 'public/' + id + '.png'
      await img.decode()
      art[id] = img
    }),
  )
  const glyphs = await (await fetch('/glyphs')).text()
  await Promise.all([
    document.fonts.load('900 45px "Noto Sans TC"', glyphs),
    document.fonts.load('700 60px Fredoka', 'ABC012'),
  ])
}
export function render(c, f) {
  const t = f / 60,
    i = reels.findLastIndex((r) => Math.round(r.head * 60) <= f),
    r = reels[i],
    s = Math.max(0, t - r.head)
  c.save()
  if (i < 7) painters[i](c, source(r, s), art, false)
  else stage(c, s, art)
  c.restore()
  const q = cues.find((q) => t >= q.start && t < q.end)
  if (q && q.speaker !== 8) subtitle(c, q, t)
  if (i > 0) bridge(c, s, i)
  if (i < 7) bridge(c, s - r.duration, i + 1)
}
