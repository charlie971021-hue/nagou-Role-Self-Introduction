// Original 120 BPM score. Programmatic glockenspiel, plucks, electric bass and drums.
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
const chords = {
  D: [38, 57, 62, 66, 73],
  G: [43, 59, 62, 66, 69],
  A: [45, 61, 64, 67, 71],
  B: [35, 59, 62, 66, 69],
  E: [40, 55, 59, 62, 66],
  F: [42, 57, 61, 64, 69],
}
const patterns = [
  [78, 0, 81, 83, 0, 78, 76, 0],
  [74, 0, 0, 76, 78, 0, 0, 81],
  [83, 0, 81, 0, 78, 76, 74, 0],
  [73, 0, 76, 0, 81, 0, 0, 0],
  [78, 81, 0, 78, 0, 76, 0, 74],
  [71, 0, 74, 78, 0, 81, 0, 0],
  [76, 0, 79, 0, 83, 81, 79, 0],
  [76, 0, 0, 73, 74, 76, 0, 0],
]
for (const [i, ch] of [
  ...'GADBGFEADBGFEABAGGBA DD'.replace(' ', ''),
].entries()) {
  const [root, ...notes] = chords[ch],
    a = i * 2,
    soft = i < 2 || i === 11 || i === 14 || i >= 20
  notes.forEach((key, j) => play(a, key, 0.039, 'pad', 0.21 * (j - 1.5), 2.16))
  for (let b = 0; b < 8; b++) {
    const at = a + b / 4
    if (!soft) {
      if ([0, 3, 4, 6].includes(b))
        play(at, root + (b === 3 ? 12 : 0), 0.17, 'bass', 0, 0.36)
      if (b % 2 === 0)
        add(
          at,
          0.28,
          b % 4 ? 0.11 : 0.2,
          0,
          (t) => sin(tau * (53 * t + 1.55 * (1 - exp(-45 * t)))) * exp(-15 * t),
        )
      if (b % 4 === 2)
        add(
          at,
          0.18,
          0.105,
          0.05,
          (t) => (rand() + 0.61 * sin(1300 * t)) * exp(-19 * t),
        )
      add(at, 0.11, b % 2 ? 0.042 : 0.02, 0.26, (t) => rand() * exp(-48 * t))
    }
    play(
      at,
      notes[[0, 2, 1, 3, 2, 1, 3, 2][b]] + (soft ? 12 : 0),
      soft ? 0.065 : 0.075,
      'pluck',
      b % 2 ? 0.34 : -0.34,
    )
    const melody = patterns[(i + 6) % 8][b]
    if (melody && i < 20) play(at, melody, soft ? 0.104 : 0.088, 'bell', -0.1)
  }
}
;[74, 78, 81, 85, 86].forEach((n, j) =>
  play(42.4 + j * 0.147, n, 0.107, 'bell', j * 0.15 - 0.3, 2),
)
write('music')
reset()
for (let a of [4, 12, 23, 34, 41]) {
  let filtered = 0
  add(a - 0.42, 0.84, 0.21, 0, (t) => {
    filtered += 0.11 * (rand() - filtered)
    return filtered * sin((PI * t) / 0.84) ** 3
  })
  ;[78, 81, 86].forEach((n, i) =>
    play(a + i * 0.079, n, 0.13, 'bell', -0.3 + i * 0.3),
  )
}
for (let a of [
  0.36, 5.56, 8.4, 12.94, 14.14, 16.76, 24.59, 25.04, 25.48, 35.02, 39.43,
]) {
  add(
    a,
    0.17,
    0.16,
    -0.14,
    (t) => sin(tau * (375 * t + 1490 * t * t)) * exp(-17 * t),
  )
}
for (let a of [0, 29.25, 41.5])
  for (let j = 0; j < 13; j++)
    play(
      a +
        [
          0, 0.062, 0.13, 0.2, 0.26, 0.35, 0.46, 0.58, 0.68, 0.83, 1, 1.25,
          1.57,
        ][j],
      [74, 78, 81, 83, 85, 86, 90, 93, 95, 97, 98, 102, 105][j],
      0.115 - 0.004 * j,
      'bell',
      sin(j * 1.7) * 0.52,
    )
write('fx')
