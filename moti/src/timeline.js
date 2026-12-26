export const fps = 60
export const cuts = [0, 8, 18, 32, 45]
export const art = { moti: 'moti.png' }
export const mix = { music: 0.68, fx: 0.62, voice: 1 }
export const profile = [
  ['年齡', '22 歲'],
  ['種族', '狐狸'],
  ['代表色', '深紫色、黑色'],
  ['服飾', '哥德和風洋裝'],
]
export const lines = [
  {
    at: 1.48,
    end: 6.88,
    file: null,
    cues: [
      [0, '你好，'],
      [1.97, '我是煙迷墨提。'],
    ],
  },
  {
    at: 9.04,
    end: 16.51,
    file: null,
    cues: [
      [0, '正如你所見，'],
      [2.98, '我是一名狐狸少女。'],
    ],
  },
  {
    at: 18.06,
    end: 24.76,
    file: null,
    cues: [
      [0, '比起喧鬧的地方，'],
      [1.94, '我更喜歡在寧靜的夜晚，'],
      [4.54, '感受微風與月光。'],
    ],
  },
  {
    at: 24.96,
    end: 31.88,
    file: null,
    cues: [
      [0, '有時候，'],
      [1.13, '停下腳步欣賞身旁的事物，'],
      [4.04, '也是一件相當美好的事情呢。'],
    ],
  },
  {
    at: 32.47,
    end: 39.34,
    file: null,
    cues: [
      [0, '呵呵……'],
      [1.34, '看來我們還有許多時間'],
      [4.21, '可以慢慢認識彼此。'],
    ],
  },
  {
    at: 39.88,
    end: 44.04,
    file: null,
    cues: [
      [0, '願你我能夠度過'],
      [2.02, '一段美好的時光。'],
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
