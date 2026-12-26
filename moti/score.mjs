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
// Moon on the Water. An original 90 BPM nocturne, in two-second measures.
// Koto-like strings, airy flute, quiet skin drum and sympathetic resonances.
const hz = (n) => 440 * 2 ** ((n - 69) / 12)
const fade = (x) => Math.max(0, Math.min(1, x))
function silk(at, n, v, pan, duration, bend = 0) {
  const w = tau * hz(n)
  let phase = 0,
    noise = 0
  add(at, duration, v, pan, (t) => {
    const press = fade((t - 0.16) * 7) * fade((0.65 - t) * 4)
    phase += (w / rate) * (1 + 0.006 * exp(-13 * t) + 0.05946 * bend * press)
    noise += 0.43 * (rand() - noise)
    return (
      (sin(phase) +
        0.36 * sin(phase * 1.0023) +
        0.48 * sin(2.001 * phase) * exp(-2.4 * t) +
        0.22 * sin(3.004 * phase) * exp(-5 * t) +
        0.16 * sin(5.012 * phase) * exp(-6 * t) +
        0.23 * noise * exp(-79 * t)) *
      exp(-(n > 64 ? 2.11 : 1.66) * t) *
      fade((duration - t) * 8)
    )
  })
}
function reeds(at, n, v, pan, duration) {
  let phase = 0,
    breath = 0,
    body = 0
  const w = tau * hz(n)
  add(at, duration, v, pan, (t) => {
    const vibrato = fade(t * 2.06) * sin(31 * t + 0.39 * sin(7 * t))
    phase +=
      (w / rate) *
      (1 -
        0.018 * exp(-14 * t) +
        0.0034 * vibrato -
        0.008 * exp(-12 * (duration - t)))
    breath += 0.26 * (rand() - breath)
    body += 0.024 * (breath - body)
    const envelope = fade(t * 8) * fade((duration - t) * 4.3)
    return (
      (0.93 + 0.08 * vibrato) *
      envelope *
      (sin(phase) +
        (0.17 + 0.087 * sin(3 * t)) * sin(2 * phase + 0.3) +
        0.061 * sin(3 * phase) +
        (0.24 + 0.63 * exp(-12 * t)) * (breath - body))
    )
  })
}
function pad(at, n, v, pan, dur) {
  const w = tau * hz(n)
  add(at, dur, v, pan, (t) => {
    const u = w * t + 0.054 * sin(28 * t)
    return (
      fade(1.73 * t) *
      fade(1.32 * (dur - t)) *
      (0.6 * sin(u) +
        0.36 * sin(w * t * 0.996 + 0.3) +
        0.27 * sin(w * t * 1.003) +
        0.19 * sin(2 * u) +
        0.11 * sin(3 * u))
    )
  })
}
function chime(at, n, v, pan) {
  const w = tau * hz(n)
  add(at, 3.25, v, pan, (t) => {
    const u = w * t
    return (
      exp(-1.77 * t) *
      (sin(u) +
        0.37 * sin(u * 2.004) +
        0.126 * sin(3.011 * u) * exp(-3.1 * t) +
        0.093 * sin(4.64 * u) * exp(-4.3 * t))
    )
  })
}
function hall() {
  // Cross-channel early reflections and a soft, dispersive tail.
  for (const side of [0, 1]) {
    const dry = bus[side].slice()
    for (const [j, d] of [2039, 2383, 2927, 3217, 3671, 4591, 5347].entries()) {
      const width = d + side * 143
      const buffer = new Float32Array(width)
      let damped = 0
      for (let i = 0; i < len; i++) {
        const p = i % width
        damped += 0.42 * (buffer[p] - damped)
        buffer[p] = dry[i] + (0.766 - j * 0.013) * damped
        bus[side][i] += 0.106 * damped
      }
    }
  }
}
const voicings = {
  e: [40, 47, 52, 57, 64],
  a: [33, 45, 52, 60, 71],
  f: [41, 48, 53, 57, 64],
  d: [38, 45, 53, 57, 60],
  c: [36, 43, 52, 59, 64],
  g: [31, 43, 50, 57, 59],
  b: [35, 47, 52, 57, 62],
  end: [33, 45, 52, 60, 64],
}
// Six eighth-note positions per measure. Silence leaves space for the replies.
const song = [
  ['e', 76, 0, 71, 72, 0, 69],
  ['a', 64, 0, 0, 60, 59, 0],
  ['f', 57, 64, 69, 0, 0, 72],
  ['b', 71, 0, 0, 64, 0, 0],
  ['a', 69, 0, 64, 0, 60, 59],
  ['c', 60, 0, 0, 64, 67, 0],
  ['d', 69, 72, 0, 65, 0, 62],
  ['f', 64, 0, 69, 0, 72, 0],
  ['e', 71, 0, 64, 65, 0, 59],
  ['a', 60, 0, 0, 52, 0, 0],
  ['f', 53, 0, 60, 0, 64, 0],
  ['d', 57, 0, 0, 62, 0, 65],
  ['e', 64, 0, 59, 0, 57, 0],
  ['c', 60, 64, 0, 67, 0, 72],
  ['g', 71, 0, 67, 0, 62, 0],
  ['e', 64, 0, 0, 71, 0, 0],
  ['a', 72, 0, 71, 69, 0, 64],
  ['f', 65, 0, 60, 0, 57, 0],
  ['c', 64, 67, 0, 72, 76, 0],
  ['d', 74, 0, 69, 72, 0, 65],
  ['b', 64, 0, 59, 62, 0, 0],
  ['e', 71, 0, 65, 64, 0, 59],
  ['end', 57, 64],
]
song.forEach(([key, ...notes], bar) => {
  const at = bar * 2,
    chord = voicings[key]
  const calm = bar >= 9 && bar <= 15
  chord.forEach((n, i) =>
    pad(
      at + 0.018 * i,
      n,
      i === 0 ? 0.108 : 0.048,
      0.42 * sin(i * 2 + 0.1 * bar),
      2.87,
    ),
  )
  silk(at, chord[0], 0.114, -0.13, 2.7)
  if (bar !== 22) silk(at + 1.014, chord[1], 0.088, 0.26, 1.69)
  if (!calm && bar < 21) {
    add(
      at,
      0.97,
      0.121,
      0.03,
      (t) => sin(323 * t + 9 * (1 - exp(-25 * t))) * exp(-5.47 * t),
    )
    if (bar % 2)
      add(
        at + 1.34,
        0.61,
        0.067,
        0.13,
        (t) =>
          (sin(646 * t + 4 * (1 - exp(-20 * t))) + 0.25 * sin(782 * t)) *
          exp(-8 * t),
      )
  }
  notes.forEach((n, j) => {
    if (!n) return
    const when = at + j / 3 + 0.009 + 0.008 * rand()
    silk(
      when,
      n,
      (j === 0 ? 0.139 : 0.092) * (calm ? 0.77 : 1),
      0.36 * sin(2.13 * j + bar),
      2.74,
      j === 0 && [2, 8, 14, 17].includes(bar) ? 1 : 0,
    )
    if (n >= 69 && j === 0) chime(when + 0.026, n + 12, 0.034, -0.28)
  })
})
for (const [start, n, duration] of [
  [2.65, 64, 1.17],
  [4, 65, 0.63],
  [4.68, 69, 1.78],
  [6.64, 64, 0.96],
  [9.33, 60, 1.03],
  [10.36, 64, 1.53],
  [12.15, 65, 1.09],
  [13.34, 62, 0.54],
  [14.06, 60, 1.42],
  [16, 59, 1.74],
  [18.19, 69, 2.04],
  [20.31, 72, 1.57],
  [21.98, 69, 1.34],
  [23.32, 65, 0.68],
  [24, 64, 1.77],
  [26.7, 67, 0.74],
  [27.39, 64, 0.57],
  [28, 62, 1.48],
  [29.63, 59, 0.76],
  [30.44, 64, 1.3],
  [32, 69, 1.68],
  [33.74, 71, 0.4],
  [34.12, 72, 1.41],
  [35.54, 69, 0.54],
  [36.22, 67, 1.04],
  [37.32, 64, 0.55],
  [38.05, 65, 1.15],
  [39.31, 62, 1.01],
  [40.6, 59, 0.88],
  [42.02, 64, 1.74],
])
  reeds(start, n, 0.092, 0.097, duration)
for (const t of [3.57, 11.62, 17.6, 31.6, 42.94])
  for (const [j, n] of [52, 57, 59, 60, 64, 69].entries())
    silk(t + 0.055 * j, n, 0.041, j * 0.16 - 0.42, 1.9)
hall()
write('music')
reset()
function wind(at, duration, v, pan) {
  let a = 0,
    b = 0
  add(at, duration, v, pan, (t) => {
    a += (rand() - a) * (0.018 + 0.051 * sin((PI * t) / duration))
    b += (a - b) * 0.009
    return (a - b) * sin((PI * t) / duration) ** 3
  })
}
for (let j = 0; j < 6; j++) wind(7 * j, 8, 0.052, sin(4 * j) * 0.71)
for (const t of [1, 8, 18, 24.88, 32, 39.6, 44.1]) {
  wind(t - 0.97, 1.82, 0.196, -0.5)
  wind(t - 0.46, 1.24, 0.161, 0.47)
}
for (const [i, t] of [
  1.94, 3.41, 8.23, 11.96, 18.24, 22.7, 25.33, 28.18, 32.27, 38.9, 41.88, 43.86,
].entries()) {
  chime(t, [88, 83, 81, 76][i % 4], 0.055, 0.49 * cos(i * 4))
  chime(t + 0.142, [81, 76, 72, 69][i % 4], 0.027, 0.26 * sin(i * 2))
}
for (let j = 0; j < 24; j++) {
  const f = 600 + 245 * rand()
  add(
    19.2 + j * 0.51 + 0.22 * rand(),
    0.19,
    0.017,
    0.63 * rand(),
    (t) => sin(tau * f * t * (0.6 + 1.97 * t)) * exp(-33 * t),
  )
}
hall()
write('fx')
