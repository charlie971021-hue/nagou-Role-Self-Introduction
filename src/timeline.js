export const fps = 60
export const cuts = [0, 4, 12, 23, 34, 41, 45]
export const art = { yu: 'yu.png', li: 'li.png', fox: 'fox.png', logo: null }
// Each line is independent. Set file to e.g. 'voice/yu-01.wav' after recording.
export const lines = [
  {
    who: '奈羽',
    at: 4.26,
    end: 11.75,
    file: 'voice/yu-01.wav',
    cues: [
      [0, '哈囉！大家好呀！'],
      [2.06, '我是妮依奈珍羽，'],
      [4.25, '大家也可以叫我奈羽喔！'],
    ],
  },
  {
    who: '奈羽',
    at: 12.55,
    end: 22.32,
    file: 'voice/yu-02.wav',
    cues: [
      [0, '無論是遊戲、'],
      [1.62, '故事，'],
      [2.82, '還是各種有趣的冒險，'],
      [5.82, '我都想和大家一起體驗！'],
    ],
  },
  {
    who: '奈維狸',
    at: 23.32,
    end: 33.35,
    file: 'voice/li-03.wav',
    cues: [
      [0, '我是奈維狸！'],
      [1.95, '別看我現在這個樣子，'],
      [4.88, '我可是能夠變成小狐狸的喔！'],
    ],
  },
  {
    who: '奈羽',
    at: 34.35,
    end: 39.28,
    file: 'voice/yu-04.wav',
    cues: [
      [0, '那麼，'],
      [0.89, '接下來就一起看看我們的日常吧！'],
    ],
  },
  { who: '奈維狸', at: 41.42, end: 42.95, file: 'voice/li-05.wav', cues: [[0, '出發囉！']] },
]
export const cues = lines.flatMap((l) =>
  l.cues.map(([time, text], i) => ({
    who: l.who,
    text,
    start: l.at + time,
    end: i + 1 < l.cues.length ? l.at + l.cues[i + 1][0] : l.end,
  })),
)
export const mix = { music: 0.38, fx: 0.54, 奈羽: 1, 奈維狸: 1 }
