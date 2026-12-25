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
// Moon Gate — 6/8. Koto-like plucks over a slow bowed ensemble.
function strings(at, n, dur, v, pan) {
  const f = tau * 440 * 2 ** ((n - 69) / 12)
  add(at, dur, v, pan, (t) => {
    let u = f * t + 0.16 * sin(29 * t)
    return (
      (sin(u) +
        sin(u * 1.003) +
        sin(u * 0.998) +
        0.35 * sin(2 * u) +
        0.18 * sin(3.002 * u)) *
      0.34 *
      Math.min(1, t * 2.4, (dur - t) * 2.2)
    )
  })
}
function koto(at, n, v, p) {
  const f = tau * 440 * 2 ** ((n - 69) / 12)
  add(at, 2.46, v, p, (t) => {
    let u = f * t + 0.24 * (1 - exp(-21 * t))
    return (
      (sin(u) +
        0.43 * sin(2.003 * u) +
        0.24 * sin(3.01 * u) +
        0.22 * sin(5.04 * u) * exp(-8 * t) +
        0.11 * rand() * exp(-68 * t)) *
      exp(-2.8 * t)
    )
  })
}
const harmonies = {
  a: [38, 50, 57, 62, 65, 72],
  b: [34, 53, 58, 62, 65, 69],
  c: [36, 55, 60, 62, 64, 67],
  d: [33, 52, 57, 60, 64, 67],
  e: [31, 50, 55, 58, 62, 69],
  f: [29, 48, 53, 57, 60, 67],
  g: [33, 52, 57, 61, 64, 69],
}
const melody = [
  [81, 0, 77, 76, 74, 0],
  [72, 0, 74, 77, 0, 0],
  [79, 81, 84, 0, 79, 0],
  [76, 0, 0, 72, 74, 76],
  [77, 0, 81, 0, 0, 79],
  [77, 0, 74, 72, 0, 69],
  [70, 0, 74, 77, 79, 0],
  [81, 0, 0, 0, 73, 0],
]
for (let i = 0; i < 22; i++) {
  const ch = 'abacbd' + 'fecdb' + 'eagabc' + 'fbega'
  const [low, ...notes] = harmonies[ch[i]]
  const a = i * 2
  strings(a, low, 2.45, 0.092, 0)
  notes.forEach((n, j) => strings(a + 0.025 * j, n, 2.4, 0.047, (j - 2) * 0.24))
  for (let j = 0; j < 6; j++) {
    const at = a + j / 3 + 0.009 * sin(j * 9 + i)
    koto(
      at,
      notes[[0, 1, 2, 4, 3, 2][j]],
      j === 0 ? 0.103 : 0.061,
      j % 2 ? 0.32 : -0.32,
    )
    const m = melody[(i + 6) % 8][j]
    if (i > 1 && i < 20 && m) {
      koto(at, m, 0.087, -0.13)
      play(at + 0.013, m, 0.057, 'bell', 0.17)
    }
  }
  if (i > 1 && i < 20) {
    for (const offset of [0, 1, 1.66])
      add(
        a + offset,
        0.61,
        offset === 0 ? 0.14 : 0.064,
        0.03,
        (t) => sin(tau * (69 * t + 0.92 * (1 - exp(-79 * t)))) * exp(-10 * t),
      )
  }
}
;[62, 69, 74, 76, 81, 86].forEach((n, j) =>
  koto(42 + j * 0.139, n, 0.145, j * 0.106 - 0.27),
)
write('music')
reset()
for (const a of [4, 12, 23, 26.12, 29.23, 32.04, 35, 43]) {
  let smooth = 0
  add(a - 0.59, 1.22, 0.13, 0, (t) => {
    smooth += 0.084 * (rand() - smooth)
    return smooth * sin((PI * t) / 1.22) ** 2
  })
}
for (const a of [0.34, 5.46, 13.06, 23, 35.36, 41.32]) {
  ;[74, 81, 86, 89, 93].forEach((n, i) =>
    play(a + 0.076 * i, n, 0.085 - 0.009 * i, 'bell', -0.4 + 0.2 * i, 2),
  )
}
for (let i = 0; i < 5; i++)
  play(13.06 + i * 1.23, [81, 86, 89, 91, 93][i], 0.063, 'bell', 0.32)
write('fx')
