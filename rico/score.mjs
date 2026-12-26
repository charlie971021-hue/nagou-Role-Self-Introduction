import { writeFileSync } from 'node:fs'
const rate = 48000,
  len = 45 * rate
let bus,
  seed = 640
const rand = () =>
  (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2147483648 - 1
const { sin, exp, PI } = Math,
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
// Tea for Two Hearts. A lightly swung, original 120 BPM score in F major.
// All voices, percussion and effects are synthesized locally.
const hz = (n) => tau * 440 * 2 ** ((n - 69) / 12)
function pluck(at, n, gain, pan, type = 0) {
  const w = hz(n)
  add(at, type === 2 ? 2.19 : 1.28, gain, pan, (t) => {
    const u = w * t
    if (type === 1)
      return (
        (sin(u + 0.22 * sin(2 * u) * exp(-25 * t)) +
          0.32 * sin(2 * u) +
          0.13 * sin(3 * u)) *
        exp(-3.2 * t)
      )
    if (type === 2)
      return (
        (sin(u) +
          0.22 * sin(2.006 * u) * exp(-4 * t) +
          0.12 * sin(4.13 * u) * exp(-9 * t)) *
        exp(-2.77 * t)
      )
    const attack = exp(-18 * t)
    return (
      (sin(u + 0.48 * attack * sin(u)) +
        0.31 * sin(2 * u + 0.13) +
        0.13 * sin(3.005 * u) * exp(-5 * t) +
        attack * 0.11 * rand()) *
      exp(-5.9 * t)
    )
  })
}
function velvet(at, n, duration, gain, pan) {
  const w = hz(n)
  add(at, duration, gain, pan, (t) => {
    const u = w * t + 0.062 * sin(31 * t)
    return (
      (0.52 * sin(u) +
        0.35 * sin(u * 1.003) +
        0.22 * sin(u * 0.997) +
        0.18 * sin(2 * u) +
        0.08 * sin(3 * u)) *
      Math.min(1, 8 * t, 4 * (duration - t))
    )
  })
}
function marimba(at, n, gain, p) {
  const w = hz(n)
  add(
    at,
    0.92,
    gain,
    p,
    (t) =>
      (sin(w * t) +
        0.2 * sin(3.99 * w * t) * exp(-19 * t) +
        0.06 * sin(w * t * 8.1) * exp(-40 * t)) *
      exp(-5 * t),
  )
}
function shaker(at, v, pan) {
  let last = 0
  add(at, 0.124, v, pan, (t) => {
    const y = rand()
    const a = (y - last) * 0.6
    last = y
    return a * exp(-32 * t) * (1 - exp(-540 * t))
  })
}
function drum(at, v) {
  add(
    at,
    0.39,
    v,
    0,
    (t) => sin(346 * t + 9 * (1 - exp(-46 * t))) * exp(-12 * t),
  )
}
function rim(at, v) {
  let f = 0
  add(at, 0.17, v, 0.14, (t) => {
    f += 0.35 * (rand() - f)
    return (
      (0.65 * f +
        0.25 * sin(1324 * t) * exp(-27 * t) +
        0.28 * sin(2343 * t) * exp(-48 * t)) *
      exp(-19 * t)
    )
  })
}
const chords = {
  F: [41, 48, 57, 60, 64, 67],
  Dm: [38, 45, 53, 57, 60, 64],
  Gm: [43, 50, 53, 58, 62, 69],
  C: [36, 43, 52, 58, 62, 67],
  A: [45, 52, 55, 61, 64, 69],
  Am: [45, 52, 55, 60, 64, 69],
  Bb: [34, 41, 53, 57, 62, 65],
  Bbm: [34, 41, 53, 56, 61, 65],
  F6: [41, 48, 57, 60, 62, 65],
}
// Each row contains one bar and the 8th-note melody, with room for the lines.
const tune = [
  ['F', 0, 72, 69, 0, 67, 69, 0, 76],
  ['Dm', 74, 0, 69, 65, 0, 0, 0, 64],
  ['Gm', 65, 0, 67, 70, 74, 0, 72, 70],
  ['C', 67, 0, 0, 64, 0, 62, 60],
  ['F', 69, 0, 72, 76, 0, 0, 72],
  ['Am', 67, 0, 64, 0, 60, 64, 69],
  ['Bb', 70, 0, 74, 72, 0, 69, 65],
  ['Gm', 62, 0, 65, 0, 67, 0, 70, 69],
  ['C', 67, 0, 64, 0, 62, 0, 60],
  ['Dm', 65, 0, 69, 72, 76, 0, 74],
  ['A', 73, 0, 69, 0, 67, 64, 0, 61],
  ['Dm', 62, 65, 69, 0, 72, 0, 69],
  ['Bb', 65, 0, 0, 62, 0, 0, 0, 65],
  ['Am', 64, 0, 60, 0, 0, 0, 0, 64],
  ['Gm', 62, 0, 65, 0, 69, 0, 67, 0],
  ['C', 64, 0, 62, 60, 0, 0, 64, 67],
  ['F', 69, 0, 72, 0, 67, 69, 0, 76],
  ['Am', 72, 0, 64, 67, 0, 0, 0, 69],
  ['Bb', 74, 0, 70, 0, 65, 0, 69, 72],
  ['Bbm', 73, 0, 68, 65, 0, 0, 61],
  ['C', 64, 0, 67, 72, 74, 0, 70, 67],
  ['F6', 69, 0, 67, 65, 0, 0, 0, 72],
  ['F6', 77],
]
tune.forEach(([name, ...melody], bar) => {
  const chord = chords[name],
    at = bar * 2,
    quiet = bar >= 12 && bar <= 15
  const energy = quiet ? 0.79 : 1
  chord
    .slice(2, 5)
    .forEach((n, j) =>
      velvet(
        at + 0.016 * j,
        n,
        bar === 22 ? 1 : 2.12,
        0.035 * energy,
        (j - 1) * 0.48,
      ),
    )
  pluck(at, chord[0], 0.189 * energy, 0, 1)
  if (bar < 22) {
    pluck(at + 1, chord[1], 0.127 * energy, 0, 1)
    const comp = quiet ? [0.53, 1.56] : [0.29, 0.79, 1.29, 1.79]
    comp.forEach((d, i) => {
      const keys = chord.slice(i % 2 ? 3 : 2, i % 2 ? 6 : 5)
      keys.forEach((note, j) =>
        pluck(
          at + d + j * 0.015,
          note,
          (0.05 + 0.008 * rand()) * energy,
          -0.42 + j * 0.18,
        ),
      )
    })
    if (bar > 0 && !quiet) {
      drum(at, 0.133)
      drum(at + 1, 0.101)
      rim(at + 0.5, 0.119)
      rim(at + 1.5, 0.102)
      if (bar % 4 === 3) rim(at + 1.78, 0.067)
      for (let m = 0; m < 8; m++)
        shaker(at + m * 0.25 + 0.023 * (m % 2), m % 2 ? 0.035 : 0.022, 0.36)
    }
  }
  melody.forEach((n, i) => {
    if (!n) return
    const when = at + i * 0.25 + (i % 2 ? 0.032 : 0)
    if (quiet) velvet(when, n, 0.58, 0.102, -0.09)
    else marimba(when, n, 0.125, 0.08)
    if (i % 2 === 0 || bar === 0 || quiet)
      pluck(when + 0.009, n + (n < 72 ? 12 : 0), quiet ? 0.049 : 0.064, 0.23, 2)
  })
})
write('music')
reset()
// Jam bubbles, pastry crumbs, soft wipes and porcelain clinks.
function bubble(time, k, pan) {
  add(
    time,
    0.29,
    0.116,
    pan,
    (t) =>
      sin(tau * k * (t - 0.045 * (1 - exp(-16 * t)))) *
      (1 - exp(-195 * t)) *
      exp(-17 * t),
  )
}
function whoosh(time, pan) {
  let f = 0,
    h = 0
  add(time - 0.52, 1.04, 0.173, pan, (t) => {
    f += (rand() - f) * (0.013 + 0.12 * t)
    h += 0.025 * (f - h)
    return (f - h) * sin((PI * t) / 1.04) ** 3
  })
}
for (const t of [8, 18, 25, 32, 39.56, 44.2]) {
  whoosh(t, -0.28)
  whoosh(t + 0.12, 0.39)
  for (const [i, n] of [72, 77, 81].entries())
    pluck(t - 0.24 + i * 0.102, n, 0.059, (i - 1) * 0.44, 2)
}
for (const [i, t] of [
  0.82, 1.77, 3.58, 3.8, 4.04, 8.48, 8.88, 9.2, 9.61, 11.25, 13.1, 14.53, 18.38,
  18.63, 19.81, 21.3, 25.39, 27.67, 29.86, 32.83, 34.44, 37.18, 39.84, 41.27,
  41.54,
].entries())
  bubble(t, [740, 942, 659, 880][i % 4], 0.27 * sin(i * 6.8))
for (let j = 0; j < 14; j++)
  shaker(22.29 + 0.019 * j, 0.13 * (1 - j / 15), -0.34)
for (const t of [25.65, 25.81])
  add(
    t,
    0.7,
    0.035,
    0.32,
    (u) => (sin(8280 * u) + 0.32 * sin(16400 * u)) * exp(-9 * u),
  )
for (let j = 0; j < 4; j++)
  pluck(42.8 + 0.176 * j, [69, 72, 77, 81][j], 0.061, -0.38 + 0.24 * j, 2)
write('fx')
