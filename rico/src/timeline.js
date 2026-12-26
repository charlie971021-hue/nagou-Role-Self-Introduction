export const fps = 60
export const cuts = [0, 8, 18, 32, 45]
export const profile = [
  ['年齡', '16 歲'],
  ['身高', '147 cm'],
  ['生日', '4 月 19 日'],
  ['代表色', '奶油色、粉紅色、棕色'],
]
export const art = { rico: 'rico.png' }
export const mix = { music: 1, fx: 0.85, voice: 1 }
export const lines = [
  {
    at: 1,
    end: 6.46,
    file: null,
    cues: [
      [0, '大家好呀～'],
      [2.42, '我是甘諾璃可！'],
    ],
  },
  {
    at: 8.32,
    end: 17.54,
    file: null,
    cues: [
      [0, '我最喜歡甜甜的東西了！'],
      [2.96, '像是草莓蛋糕、'],
      [4.97, '布丁，'],
      [6.25, '還有各種可愛的小點心！'],
    ],
  },
  {
    at: 18.29,
    end: 24.51,
    file: null,
    cues: [
      [0, '唔……'],
      [1.32, '光是想到這些，'],
      [3.09, '就忍不住想吃一口了呢！'],
    ],
  },
  {
    at: 25.18,
    end: 31.59,
    file: null,
    cues: [
      [0, '如果大家今天有點累了，'],
      [2.86, '就來和璃可一起'],
      [4.62, '休息一下吧。'],
    ],
  },
  {
    at: 32.68,
    end: 39.27,
    file: null,
    cues: [
      [0, '希望我的存在，'],
      [2.2, '能為你的每一天'],
      [4.46, '增添一點甜蜜。'],
    ],
  },
  {
    at: 40.03,
    end: 43.68,
    file: null,
    cues: [
      [0, '今天也要'],
      [1.31, '幸福滿滿喔！'],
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
