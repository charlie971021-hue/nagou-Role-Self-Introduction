export const fps = 60
export const cuts = [0, 8, 18, 32, 45]
export const profile = [
  ['身分', '死神'],
  ['年齡', '2420 歲'],
  ['身高', '165 cm'],
  ['生日', '2 月 7 日'],
]
export const art = { kuro: 'kuro.png' }
export const mix = { music: 0.82, fx: 0.72, voice: 1 }
export const lines = [
  {
    at: 1.4,
    end: 6.95,
    file: null,
    cues: [
      [0, '……你好，'],
      [2.5, '我是哭羅曉薇。'],
    ],
  },
  {
    at: 8.1,
    end: 10.98,
    file: null,
    cues: [
      [0, '如你所見，'],
      [1.14, '我是一名死神。'],
    ],
  },
  {
    at: 11.1,
    end: 18.38,
    file: null,
    cues: [
      [0, '我已經度過了兩千多年的時光，'],
      [3.5, '也見證了許多生命的開始與結束。'],
    ],
  },
  {
    at: 19.68,
    end: 30.48,
    file: null,
    cues: [
      [0, '不過，'],
      [1.72, '你不必害怕。'],
      [4.82, '我並沒有你想像中的'],
      [8.16, '那麼可怕。'],
    ],
  },
  {
    at: 32.72,
    end: 39.42,
    file: null,
    cues: [
      [0, '既然我們能夠在此相遇，'],
      [3.47, '或許也是一種緣分吧。'],
    ],
  },
  {
    at: 40.05,
    end: 43.98,
    file: null,
    cues: [
      [0, '那麼……'],
      [1.89, '請多指教。'],
    ],
  },
]
export const cues = lines.flatMap((l) =>
  l.cues.map(([delay, text], i) => ({
    text,
    start: l.at + delay,
    end: l.cues[i + 1] ? l.at + l.cues[i + 1][0] : l.end,
  })),
)
