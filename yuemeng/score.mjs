import { writeFileSync } from 'node:fs'
const rate = 48000,
  len = 45 * rate
let bus,
  seed = 640
const rand = () =>
  (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2147483648 - 1
const { sin, cos, exp, PI } = Math,
  tau = 2 * PI
const reset = () => (bus = [new Float32Array(len), new Float32Array(len)])
function add(at, dur, gain, pan, synth) {
  const offset = Math.round(at * rate),
    n = Math.min(Math.round(dur * rate), len - offset)
  for (let j = 0; j < n; j++) {
    const v = synth(j / rate) * gain * Math.min(1, j / 90, (n - j) / 500)
    bus[0][j + offset] += v * (1 - pan)
    bus[1][j + offset] += v * (1 + pan)
  }
}
function write(name) {
  const buf = Buffer.alloc(len * 4 + 44)
  buf.write('RIFF')
  buf.writeUInt32LE(buf.length - 8, 4)
  buf.write('WAVEfmt ', 8)
  buf.writeUInt32LE(16, 16)
  buf.writeUInt16LE(1, 20)
  buf.writeUInt16LE(2, 22)
  buf.writeUInt32LE(rate, 24)
  buf.writeUInt32LE(rate * 4, 28)
  buf.writeUInt16LE(4, 32)
  buf.writeUInt16LE(16, 34)
  buf.write('data', 36)
  buf.writeUInt32LE(len * 4, 40)
  for (let i = 0; i < len; i++)
    for (let a = 0; a < 2; a++) {
      const echo = i > 18000 ? 0.19 * bus[1 - a][i - 18000] : 0
      buf.writeInt16LE(
        Math.round(
          31000 * Math.tanh(bus[a][i] + echo) * Math.min(1, (len - i) / 30000),
        ),
        44 + 4 * i + a * 2,
      )
    }
  writeFileSync('public/' + name + '.wav', buf)
}
reset()
// Skybound Pages. 80 BPM, 20 measures of 3/4. Eighth notes in each
// row are a celesta phrase, with softer replies from harp and flute.
const hz = (n) => tau * 440 * 2 ** ((n - 69) / 12)
const ramp = (p) => Math.max(0, Math.min(1, p))
function key(at, n, gain, pan, bell = false) {
  const w = hz(n)
  add(at, bell ? 3.4 : 2.72, gain, pan, (t) => {
    const u = w * t
    const transient = exp(-8 * t)
    const env = ramp(t * 208) * exp(-t * (bell ? 1.81 : 1.3))
    const wooden =
      0.31 * sin(2.001 * u) * exp(-1.7 * t) + 0.14 * sin(3.009 * u) * transient
    const tine =
      0.25 * sin(1.997 * u) * exp(-t) +
      0.21 * sin(3.885 * u) * transient +
      0.11 * sin(5.14 * u) * exp(-13 * t)
    return env * (sin(u) + 0.38 * sin(1.0015 * u) + (bell ? tine : wooden))
  })
}
function harp(at, n, v, pan) {
  const w = hz(n)
  add(at, 2.49, v, pan, (t) => {
    const u = w * t + 0.16 * (1 - exp(-21 * t))
    return (
      (sin(u + 0.25 * exp(-8 * t) * sin(2 * u)) +
        0.23 * sin(2 * u) * exp(-3 * t) +
        0.11 * sin(3.002 * u) * exp(-5 * t)) *
      exp(-2.31 * t)
    )
  })
}
function strings(at, n, v, pan, duration) {
  const w = hz(n),
    phase = 0.6 * rand()
  add(at, duration, v, pan, (t) => {
    const u = t * w + 0.077 * sin(t * 31 + phase)
    return (
      ramp(t * 2.63) *
      ramp((duration - t) * 1.79) *
      (0.46 * sin(u) +
        0.4 * sin(t * w * 1.004 + phase) +
        0.36 * sin(t * w * 0.997 - phase) +
        0.17 * sin(2 * u) +
        0.082 * sin(3 * u))
    )
  })
}
function flute(at, n, v, d) {
  const w = hz(n)
  let air = 0
  add(at, d, v, 0.13, (t) => {
    const u = w * t + 0.16 * ramp(t * 2.24) * sin(32 * t) + 0.68 * exp(-20 * t)
    air += 0.17 * (rand() - air)
    return (
      ramp(t * 8) *
      ramp((d - t) * 5.2) *
      (sin(u) + 0.21 * sin(2 * u) + 0.08 * air)
    )
  })
}
function space() {
  for (let a = 0; a < 2; a++) {
    const dry = bus[a].slice()
    for (let delay of [2539, 3011, 3559, 4349, 5189, 5749]) {
      delay += a * 91
      const ring = new Float32Array(delay)
      let low = 0
      for (let i = 0; i < len; i++) {
        const k = i % delay
        low += 0.45 * (ring[k] - low)
        ring[k] = dry[i] + 0.69 * low
        bus[a][i] += 0.106 * low
      }
    }
  }
}
const chords = {
  D: [38, 45, 54, 61, 64],
  A: [33, 45, 52, 59, 61],
  Bm: [35, 42, 50, 57, 62],
  G: [43, 50, 54, 59, 62],
  Em: [40, 47, 55, 59, 62],
  Fs: [42, 49, 52, 58, 61],
  Df: [42, 50, 54, 57, 64],
  As: [33, 45, 52, 57, 62],
  E: [40, 47, 52, 56, 62],
  D6: [38, 45, 54, 59, 62],
}
const bars = [
  ['D', 78, 0, 73, 74, 0, 69],
  ['G', 71, 0, 74, 81, 0, 78],
  ['Df', 76, 0, 69, 0, 66, 69],
  ['A', 73, 71, 0, 64, 0, 0],
  ['G', 71, 0, 74, 78, 76, 0],
  ['D', 69, 0, 66, 64, 0, 62],
  ['Em', 67, 71, 0, 76, 0, 78],
  ['As', 76, 0, 69, 0, 62, 64],
  ['Bm', 66, 0, 69, 71, 0, 74],
  ['Fs', 73, 0, 70, 0, 66, 61],
  ['G', 62, 0, 71, 69, 0, 67],
  ['Df', 66, 69, 0, 76, 0, 74],
  ['Em', 71, 0, 67, 64, 0, 62],
  ['A', 61, 64, 69, 0, 71, 73],
  ['D', 78, 0, 74, 73, 69, 0],
  ['G', 71, 0, 74, 81, 0, 83],
  ['E', 80, 76, 0, 74, 0, 71],
  ['As', 69, 0, 64, 0, 62, 0],
  ['A', 64, 69, 71, 73, 0, 76],
  ['D6', 74, 0, 69, 0, 78],
]
bars.forEach(([name, ...notes], i) => {
  const t = i * 2.25,
    ch = chords[name],
    v = i < 4 ? 0.84 : i < 8 ? 0.74 : i < 14 ? 0.88 : 1
  ch.forEach((n, j) =>
    strings(
      t + j * 0.021,
      n,
      v * (j === 0 ? 0.1 : 0.054),
      0.38 * sin(i * 0.2 + j * 2),
      i === 19 ? 2.25 : 2.95,
    ),
  )
  key(t, ch[0], 0.122 * v, -0.06)
  const pattern =
    i < 4 || i === 19
      ? [1, 3, 4]
      : i % 2
        ? [1, 2, 4, 3, 2, 3]
        : [1, 3, 2, 4, 3, 2]
  pattern.forEach((j, o) =>
    harp(
      t + (o * 2.25) / pattern.length + 0.018 + 0.009 * rand(),
      ch[j],
      (0.068 + 0.01 * rand()) * v,
      0.43 * cos(o + i * 0.25),
    ),
  )
  notes.forEach((n, j) => {
    if (!n) return
    const at = t + j * 0.375 + 0.02
    key(at, n, j === 0 ? 0.104 : 0.074, 0.09 * rand(), true)
    if (j === 0 || j === 3) harp(at + 0.02, n - 12, 0.066, -0.22)
    if (i >= 4 && i < 8 && j === 2) key(at + 0.083, n + 12, 0.03, 0.42, true)
  })
})
for (const [t, n, d] of [
  [3, 62, 1.12],
  [4.5, 66, 1.43],
  [6, 64, 1.58],
  [7.65, 61, 0.94],
  [9, 62, 2.08],
  [11.25, 57, 1.48],
  [12.72, 59, 0.84],
  [13.56, 62, 1.68],
  [15.78, 64, 1.44],
  [18, 71, 1.51],
  [19.49, 74, 0.77],
  [20.27, 73, 1.83],
  [22.5, 71, 1.52],
  [24, 69, 1.28],
  [25.5, 66, 1.37],
  [27, 67, 1.75],
  [29.28, 64, 1.12],
  [30.36, 69, 1.24],
  [31.59, 74, 1.36],
  [33, 69, 0.71],
  [33.79, 71, 1.31],
  [35.16, 74, 0.84],
  [36, 76, 1.53],
  [37.6, 74, 1.48],
  [39.06, 69, 1.31],
  [40.54, 73, 1.49],
  [42.81, 74, 2.04],
])
  flute(t, n, 0.078, d)
for (const t of [0.32, 7.37, 17.32, 24.57, 31.34, 39.06, 43.33]) {
  for (const [j, n] of [50, 57, 62, 66, 69, 74, 78, 81].entries())
    harp(t + j * 0.062, n, 0.044, 0.095 * j - 0.39)
}
space()
write('music')
reset()
// Paper flexes, star glints and the dawn swell.
function rustle(t, d, v, pan) {
  let air = 0,
    low = 0
  add(t, d, v, pan, (s) => {
    air += (rand() - air) * 0.235
    low += 0.062 * (air - low)
    return (
      (air - low) *
      sin((PI * s) / d) ** 3 *
      (0.65 + 0.23 * cos(39 * s) + 0.12 * sin(126 * s))
    )
  })
}
for (let t of [0.73, 2.62, 5.61, 8.04, 17.88]) {
  rustle(t - 0.36, 0.59, 0.149, 0.41)
  rustle(t - 0.12, 0.52, 0.098, -0.38)
}
for (let t of [8, 18, 25.1, 32, 39.54, 44.11]) {
  let l = 0
  add(t - 0.8, 1.55, 0.14, 0, (u) => {
    l += 0.042 * (rand() - l)
    return l * sin((PI * u) / 1.55) ** 3
  })
}
for (const [j, t] of [
  1.03, 2.34, 3.35, 9.21, 11.37, 13.61, 18.71, 20.51, 21.8, 25.38, 26.82, 29.52,
  32.41, 35.86, 39.91, 41.33, 43.21,
].entries()) {
  key(t, [81, 86, 78, 83][j % 4], 0.047, -0.41 * cos(j), true)
  key(t + 0.147, [86, 90, 81, 86][j % 4], 0.025, 0.38 * sin(j), true)
}
space()
write('fx')
