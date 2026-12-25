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
function play(at, key, gain, type = 'bell', pan = 0, length = 1.45) {
  const f = 440 * 2 ** ((key - 69) / 12) * tau
  add(at, length, gain, pan, (t) => {
    let u = f * t
    switch (type) {
      case 'bass':
        return (sin(u) + 0.28 * sin(2 * u) + 0.14 * sin(3 * u)) * exp(-4 * t)
      case 'pluck':
        return (
          (sin(u + 0.95 * sin(2 * u) * exp(-16 * t)) + 0.23 * sin(u * 2)) *
          exp(-7 * t)
        )
      case 'pad':
        return (
          (sin(u) + sin(u * 1.004)) * 0.5 * Math.min(1, t * 5, (length - t) * 3)
        )
      default:
        return (
          (sin(u) +
            0.35 * sin(u * 2.003) +
            0.16 * sin(u * 4.23) * exp(-9 * t)) *
          exp(-3.9 * t)
        )
    }
  })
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
      const echo = i > 14400 ? 0.12 * bus[1 - a][i - 14400] : 0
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
// Sun Punch — 150 BPM. Syncopated electric keys, fizzy lead and clap groove.
function brass(at, n, d, gain, pan) {
  const f = tau * 440 * 2 ** ((n - 69) / 12)
  add(at, d, gain, pan, (t) => {
    const a = t * f - 0.59 * (1 - exp(-94 * t)) + 0.044 * sin(37 * t)
    return (
      (sin(a) + 0.22 * sin(a * 2) + 0.12 * sin(a * 3) + 0.22 * sin(a * 1.004)) *
      Math.min(1, 26 * (d - t)) *
      exp(-1.95 * t)
    )
  })
}
function kick(at, gain) {
  add(
    at,
    0.29,
    gain,
    0,
    (t) => sin(tau * (55 * t + 1.57 * (1 - exp(-39 * t)))) * exp(-14 * t),
  )
}
function clap(at, gain) {
  for (let j = 0; j < 3; j++) {
    let prev = 0
    add(
      at + j * 0.013,
      0.148,
      gain * (j == 2 ? 1 : 0.7),
      0.13 * (j - 1),
      (t) => {
        const u = rand(),
          v = u - 0.6 * prev
        prev = u
        return v * exp(-t * (j == 2 ? 24 : 66))
      },
    )
  }
}
const chords = {
  F: [41, 57, 60, 64, 67],
  C: [36, 55, 60, 64, 72],
  G: [43, 55, 59, 62, 69],
  A: [33, 57, 60, 64, 67],
  D: [38, 57, 60, 65, 69],
  E: [40, 55, 59, 64, 67],
  B: [34, 53, 58, 62, 69],
}
const song = 'CG' + 'FCGAD' + 'FEADGFC' + 'ADGEFAGC' + 'FGADGC'
const hooks = [
  [0, 79, 81, 0, 84, 81, 0, 76],
  [79, 0, 76, 74, 0, 72, 0, 0],
  [77, 0, 0, 74, 72, 0, 77, 79],
  [0, 76, 79, 81, 84, 0, 0, 81],
  [74, 77, 0, 79, 81, 0, 77, 0],
  [79, 0, 0, 83, 81, 79, 0, 74],
  [76, 0, 74, 0, 72, 0, 67, 69],
  [72, 0, 0, 0, 0, 0, 0, 0],
]
for (const [i, key] of [...song].entries()) {
  const pos = i * 1.6,
    [bass, ...triad] = chords[key]
  if (pos >= 43) break
  const soft = i < 2 || i === 14 || i === 15 || i === 21
  triad.forEach((n, j) => {
    play(pos, n, 0.034, 'pad', 0.24 * (j - 1.5), 1.64)
    for (const a of [0.2, 0.6, 1, 1.4])
      play(pos + a + j * 0.006, n, 0.043, 'pluck', 0.37 - 0.23 * j, 0.25)
  })
  for (let j = 0; j < 8; j++) {
    const at = pos + j * 0.2
    if (j % 2 === 0 && (!soft || !j)) kick(at, 0.251)
    if (!soft && j % 4 === 2) clap(at, 0.11)
    if (!soft)
      add(at, 0.073, j % 2 ? 0.049 : 0.022, -0.24, (t) => rand() * exp(-t * 46))
    if ([0, 2, 3, 5, 6].includes(j))
      play(at, bass + (j === 3 ? 12 : j === 5 ? 7 : 0), 0.15, 'bass', 0, 0.19)
    const n = hooks[(i + 2) % 8][j]
    if (n) {
      const d = j < 7 && hooks[(i + 2) % 8][j + 1] ? 0.17 : 0.355
      if (!soft) brass(at, n, d, 0.088, -0.09)
      play(at, n + (soft ? 12 : 0), 0.062, 'bell', 0.29, 0.64)
    }
  }
}
for (const [i, n] of [60, 67, 72, 76, 79, 84].entries())
  play(43.24 + i * 0.069, n, 0.12, 'bell', 0.15 * i - 0.4)
write('music')
reset()
for (const at of [4, 12, 23, 26.05, 28.64, 30.98, 35, 43.48]) {
  let smooth = 0
  add(at - 0.31, 0.62, 0.213, 0, (t) => {
    smooth += 0.17 * (rand() - smooth)
    return sin((t * PI) / 0.62) ** 3 * smooth
  })
  ;[76, 79, 84].forEach((n, j) =>
    play(at + 0.062 * j, n, 0.1, 'bell', -0.23 + 0.23 * j),
  )
}
for (const [i, at] of [
  0.24, 1, 1.4, 4.6, 6.21, 8.09, 8.25, 8.41, 9.32, 12.89, 13.82, 14.75, 15.68,
  16.61, 23.62, 24.18, 26.26, 26.62, 28.97, 31.61, 35.62, 36, 38.34, 39.91,
  40.23, 41.68,
].entries()) {
  add(
    at,
    0.176,
    0.16,
    i % 2 ? 0.2 : -0.2,
    (t) => sin(tau * (((i % 3) * 65 + 296) * t + 1333 * t * t)) * exp(-14 * t),
  )
}
for (let i = 0; i < 10; i++)
  play(14.88 + i * 0.211, 65 + i * 2, 0.075, 'pluck', -0.3, 0.16)
for (let i = 0; i < 6; i++)
  play(17.1 + i * 0.061, [72, 76, 79, 84, 88, 91][i], 0.089, 'bell', -0.2)
write('fx')
