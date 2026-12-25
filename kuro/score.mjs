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
// A slow, original 3/4 nocturne. Each bar lasts two seconds.
// Notes are MIDI numbers. The clock celesta gives way to a bowed countermelody.
const frequency = (n) => tau * 440 * 2 ** ((n - 69) / 12)
function felt(at, key, gain, pan, metal = 0) {
  const w = frequency(key)
  const a = key > 68 ? 1.53 : 1.13
  add(at, 4, gain, pan, (t) => {
    const phase = w * t + 0.12 * (1 - exp(-28 * t))
    const transient = exp(-7 * t)
    return (
      (sin(phase) +
        0.32 * sin(phase * 1.0018) +
        0.29 * sin(phase * 2.001) * exp(-1.55 * t) +
        (0.14 + 0.22 * metal) *
          sin(phase * (3.007 + metal * 0.86)) *
          transient +
        0.08 * sin(phase * 5.08) * transient) *
      exp(-a * t) *
      (1 - exp(-183 * t))
    )
  })
}
function string(at, key, length, gain, pan, bow = 0) {
  const w = frequency(key),
    color = 2 + rand(),
    attack = bow ? 0.21 : 0.62
  add(at, length, gain, pan, (t) => {
    const vibrato =
      sin((29 + color) * t) * (0.1 + 0.13 * bow) * Math.min(t * 2.9, 1)
    const u = w * t + vibrato
    const envelope = Math.min(1, t / attack, (length - t) / 0.63)
    return (
      envelope *
      (0.8 + 0.2 * sin(t * 3 + color)) *
      (0.56 * sin(u) +
        0.37 * sin(w * t * 1.003 - vibrato) +
        0.31 * sin(w * t * 0.996 + 0.6) +
        0.21 * sin(2 * u) +
        (0.105 + 0.075 * bow) * sin(3 * u) +
        0.065 * sin(4.01 * u) +
        0.048 * sin(5 * u))
    )
  })
}
function hall() {
  // Decorrelated early reflections and damped parallel delays.
  for (let side = 0; side < 2; side++) {
    const dry = bus[side].slice()
    for (const [j, dt] of [2377, 3449, 3997, 4357, 5119, 5963].entries()) {
      const delay = dt + side * 157
      const buffer = new Float32Array(delay)
      let f = 0
      for (let i = 0; i < len; i++) {
        const p = i % delay
        f += 0.41 * (buffer[p] - f)
        buffer[p] = dry[i] + f * (0.77 - 0.018 * j)
        bus[side][i] += 0.097 * f
      }
    }
  }
}
const bars = [
  [38, 45, 53, 60, 64],
  [34, 41, 53, 57, 62],
  [31, 43, 50, 58, 65],
  [33, 45, 52, 55, 61],
  [38, 45, 53, 57, 64],
  [36, 43, 52, 58, 62],
  [34, 41, 50, 57, 65],
  [31, 43, 53, 58, 62],
  [33, 45, 52, 55, 61],
  [38, 45, 53, 57, 64],
  [37, 45, 52, 57, 64],
  [36, 41, 53, 57, 60],
  [35, 43, 50, 55, 62],
  [34, 41, 50, 53, 60],
  [32, 44, 51, 58, 63],
  [33, 45, 52, 55, 61],
  [34, 41, 50, 57, 65],
  [36, 43, 52, 55, 62],
  [38, 45, 53, 57, 64],
  [31, 43, 53, 58, 62],
  [33, 45, 52, 55, 61],
  [38, 45, 53, 57, 62],
]
bars.forEach((notes, i) => {
  const start = 2 * i,
    force = i < 4 ? 0.72 : i < 9 ? 0.88 : i < 16 ? 0.78 : i < 20 ? 1 : 0.69
  notes.forEach((n, j) =>
    string(
      start + 0.013 * j,
      n,
      i === 21 ? 3 : 2.67,
      (j < 1 ? 0.107 : 0.067) * force,
      0.32 * sin(j * 12.7 + i * 0.18),
    ),
  )
  felt(start, notes[0], 0.137 * force, -0.02)
  const arp =
    i < 4 || i >= 20
      ? [1, 3, 4]
      : i % 2
        ? [1, 2, 3, 4, 3, 2]
        : [1, 3, 2, 4, 2, 3]
  arp.forEach((j, m) =>
    felt(
      start + (m * (arp.length === 3 ? 2 : 1)) / 3 + 0.012 * rand() + 0.018,
      notes[j] + (m === 4 ? 12 : 0),
      (0.052 + 0.013 * rand()) * force,
      0.36 * sin(m + 1),
    ),
  )
})
// Two related phrases, with rests around each spoken entrance.
for (const [i, notes] of [
  [0, [81, 0, 0, 76, 77]],
  [1, [74, 0, 0, 0, 69]],
  [2, [70, 74, 0, 79]],
  [3, [73, 0, 69]],
  [4, [77, 76, 0, 69, 74]],
  [5, [70, 0, 67, 0, 64]],
  [6, [65, 0, 69, 72, 77]],
  [7, [74, 70, 0, 65]],
  [8, [64, 0, 67, 0, 73]],
  [9, [69, 0, 0, 0, 65]],
  [10, [64, 0, 0, 61]],
  [11, [60, 65, 69, 72]],
  [12, [71, 0, 67]],
  [13, [70, 0, 65, 0, 62]],
  [14, [63, 0, 70, 75]],
  [15, [73, 0, 0, 0, 76, 79]],
  [16, [81, 0, 0, 77, 0, 74]],
  [17, [79, 0, 76, 72]],
  [18, [77, 76, 0, 74]],
  [19, [70, 0, 67, 0, 65]],
  [20, [64, 0, 0, 61]],
  [21, [62, 69, 0, 0, 74]],
]) {
  notes.forEach((n, j) => {
    if (n)
      felt(
        i * 2 + j / 3 + 0.024,
        n,
        0.095 + (j === 0 ? 0.029 : 0),
        0.14 * rand(),
        0.84,
      )
  })
}
for (const [start, n, dur] of [
  [4, 62, 2],
  [6, 61, 2.45],
  [10, 58, 2.37],
  [12, 57, 2.28],
  [14, 55, 1.4],
  [15.1, 53, 1.1],
  [16, 52, 2.65],
  [19, 65, 1.42],
  [20, 64, 2.65],
  [22, 60, 2.75],
  [24, 62, 2.4],
  [26, 65, 1.94],
  [27.45, 62, 1.18],
  [28, 63, 2.26],
  [30, 61, 2.55],
  [32, 62, 2.41],
  [34, 67, 1.9],
  [35.44, 64, 1.24],
  [36, 65, 2.45],
  [38, 62, 2.46],
  [40, 61, 2.14],
  [42, 62, 3],
])
  string(start, n, dur, 0.072, 0.27, 1)
hall()
write('music')
reset()
// Feather sweeps, a clock escapement and low bronze strikes.
function gust(when, len, gain, pan) {
  let a = 0,
    b = 0
  add(when, len, gain, pan, (t) => {
    const u = t / len,
      z = rand()
    a += (z - a) * (0.027 + 0.08 * sin(u * PI))
    b += (z - b) * 0.008
    return (a - b) * sin(PI * u) ** 3
  })
}
for (let time of [0, 3.18, 8, 18, 22, 26, 32, 39.78, 44]) {
  if (time > 0) {
    gust(time - 0.88, 1.43, 0.22, -0.43)
    gust(time - 0.46, 1.18, 0.19, 0.54)
  }
  add(
    time,
    2.7,
    0.22,
    0,
    (t) => sin(t * 310 + 10 * (1 - exp(-21 * t))) * exp(-3.46 * t),
  )
  if ([0, 8, 18, 32, 44].includes(time)) {
    const w = frequency(time === 32 ? 58 : 62)
    add(
      time,
      4.4,
      0.088,
      -0.16,
      (t) =>
        (sin(w * t) +
          0.63 * sin(0.5 * w * t) +
          0.4 * sin(w * 2.014 * t) +
          0.15 * sin(2.83 * w * t) * exp(-4 * t)) *
        exp(-1.27 * t),
    )
  }
}
for (let j = 0; j < 20; j++) {
  const w = frequency(j % 2 ? 84 : 80)
  add(
    8 + j * 0.5,
    0.13,
    0.036,
    j % 2 ? 0.39 : -0.39,
    (t) => (sin(w * t) + 0.29 * rand()) * exp(-65 * t),
  )
}
for (const a of [2.77, 11.3, 26.9, 32.62, 41.99]) {
  for (let j = 0; j < 3; j++)
    felt(a + j * 0.14, [81, 86, 88][j], 0.031, 0.27 * j - 0.27, 1)
}
hall()
write('fx')
