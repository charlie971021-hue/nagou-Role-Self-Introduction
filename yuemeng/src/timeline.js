export const fps = 60
export const cuts = [0, 8, 18, 32, 45]
export const art = { yuemeng: 'yuemeng.png' }
export const mix = { music: 0.86, fx: 0.65, voice: 1 }
export const profile = [
  ['年齡', '24 歲'],
  ['代表色', '水藍色、白色'],
  ['個性', '溫柔、夢幻、富有想像力'],
]
export const lines = [
  {
    at: 1.02,
    end: 6.65,
    file: null,
    cues: [
      [0, '大家好～'],
      [2.27, '我是月夢茫龍！'],
    ],
  },
  {
    at: 8.53,
    end: 17.69,
    file: null,
    cues: [
      [0, '我很喜歡童話故事、'],
      [2.78, '可愛的小兔子，'],
      [5.06, '還有夜空中閃閃發亮的星星。'],
    ],
  },
  {
    at: 18.08,
    end: 24.96,
    file: null,
    cues: [
      [0, '有時候，'],
      [1.3, '我會想像自己正在一個'],
      [3.61, '充滿夢想與奇蹟的世界裡冒險。'],
    ],
  },
  {
    at: 25.21,
    end: 31.89,
    file: null,
    cues: [
      [0, '說不定，'],
      [1.14, '在星空的另一端，'],
      [3.31, '還有好多我們不知道的故事呢！'],
    ],
  },
  {
    at: 32.69,
    end: 38.83,
    file: null,
    cues: [
      [0, '你願意和我一起尋找'],
      [3.04, '那些小小的幸福嗎？'],
    ],
  },
  {
    at: 39.64,
    end: 43.95,
    file: null,
    cues: [
      [0, '那麼，'],
      [1.29, '讓我們一起出發吧！'],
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
