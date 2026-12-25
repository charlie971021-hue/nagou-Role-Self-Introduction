export const fps = 60
export const cuts = [0, 4, 12, 23, 35, 45]
export const lines = [
  {
    at: 4.68,
    end: 11.57,
    file: null,
    cues: [
      [0, '初次見面，'],
      [1.63, '我是瀨奈白狸，'],
      [4.02, '來自貍宴城的公主。'],
    ],
  },
  {
    at: 12.44,
    end: 22.73,
    file: null,
    cues: [
      [0, '雖然身為公主，'],
      [1.88, '每天都有許多事情需要處理，'],
      [5.28, '但我也很喜歡享受'],
      [7.4, '平凡而美好的時光。'],
    ],
  },
  {
    at: 23.55,
    end: 34.28,
    file: null,
    cues: [
      [0, '若是有機會，'],
      [1.88, '歡迎來到貍宴城，'],
      [4.58, '我會親自帶領各位'],
      [7.21, '認識這個美麗的地方。'],
    ],
  },
  {
    at: 36.14,
    end: 39.89,
    file: null,
    cues: [
      [0, '那麼，'],
      [1.08, '請隨我來吧。'],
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
export const profile = [
  ['身分', '貍宴城公主'],
  ['年齡', '25 歲'],
  ['身高', '152 cm'],
  ['生日', '7 月 10 日'],
  ['代表色', '白色・紫色'],
]
export const mix = { music: 0.81, fx: 0.72, voice: 1 }
export const art = {
  sena: 'sena.png',
  hall: 'hall.png',
  castle: 'castle.png',
  logo: null,
}
