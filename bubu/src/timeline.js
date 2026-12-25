export const fps = 60
export const cuts = [0, 4, 12, 23, 35, 45]
export const profile = [
  ['年齡', '16 歲'],
  ['身高', '149 cm'],
  ['生日', '3 月 7 日'],
  ['代表色', '黃色'],
  ['個性', '開朗・可愛・元氣'],
]
export const lines = [
  {
    at: 4.44,
    end: 11.44,
    file: null,
    cues: [
      [0, '哈囉哈囉！'],
      [1.67, '大家好！'],
      [3.22, '我是梨茉查布布！'],
    ],
  },
  {
    at: 13.0,
    end: 21.44,
    file: null,
    cues: [
      [0, '今天也要'],
      [1.88, '充滿元氣地'],
      [4.08, '度過每一天！'],
    ],
  },
  {
    at: 23.42,
    end: 34.36,
    file: null,
    cues: [
      [0, '不管遇到什麼事情，'],
      [3.05, '只要保持笑容，'],
      [5.64, '就一定能找到'],
      [7.98, '更多有趣的事！'],
    ],
  },
  {
    at: 35.64,
    end: 42.72,
    file: null,
    cues: [
      [0, '準備好了嗎？'],
      [2.59, '那就跟著我'],
      [4.4, '一起出發吧！'],
    ],
  },
]
export const cues = lines.flatMap((l) =>
  l.cues.map(([d, text], i) => ({
    text,
    start: l.at + d,
    end: l.cues[i + 1] ? l.at + l.cues[i + 1][0] : l.end,
  })),
)
export const mix = { music: 0.79, fx: 0.76, voice: 1 }
export const art = { bubu: 'bubu.png', logo: null }
