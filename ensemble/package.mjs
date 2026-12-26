import { writeFileSync, readFileSync } from 'node:fs'
import { reels, cues, frames, names } from './edit.mjs'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
process.chdir(fileURLToPath(new URL('out/', import.meta.url)))
const pad = (n, len = 2) => String(n).padStart(len, '0')
function time(s) {
  const x = Math.round(s * 1000)
  return (
    [
      Math.floor(x / 3600000),
      Math.floor(x / 60000) % 60,
      Math.floor(x / 1000) % 60,
    ]
      .map((a) => pad(a))
      .join(':') +
    ',' +
    pad(x % 1000, 3)
  )
}
const tracks = JSON.parse(readFileSync('pickups.json', 'utf8'))
const list = cues.slice()
if (tracks[0][3]) {
  const start = tracks[0][1]
  list.push({
    start,
    end: start + tracks[0][2],
    speaker: 4,
    text: '我已經度過了兩千多年的時光，也見證了許多生命的開始與結束。',
  })
  list.sort((a, b) => a.start - b.start)
}
writeFileSync(
  'EightLights.srt',
  list
    .map(({ start, end, speaker, text }, i) =>
      [
        i + 1,
        time(start) + ' --> ' + time(end),
        (names[speaker] || '全員') + '：' + text,
        '',
      ].join('\n'),
    )
    .join('\n'),
)
const chapters = [
  [0, '奈語宇俱樂部'],
  [4, '妮依奈珍羽 × 奈維狸'],
  ...reels
    .slice(1)
    .map((r, i) => [r.head, names[i + 2] || '八色星光・全員集結']),
]
writeFileSync(
  'chapters.txt',
  ';FFMETADATA1\ntitle=奈語宇俱樂部 ｜ 八色星光・全員集結\n' +
    chapters
      .map(
        ([at, title], i) =>
          '[CHAPTER]\nTIMEBASE=1/60\nSTART=' +
          Math.round(at * 60) +
          '\nEND=' +
          (chapters[i + 1] ? Math.round(chapters[i + 1][0] * 60) : frames) +
          '\ntitle=' +
          title +
          '\n',
      )
      .join(''),
)
const missing = tracks.filter((x) => !x[3])
writeFileSync(
  'Pickups.csv',
  '\ufeff檔名,預定秒數,可用長度（秒）,台詞\n' +
    missing
      .map(([name, at, d]) =>
        [
          name,
          at,
          d,
          name === 'kuro-history.wav'
            ? '我已經度過了兩千多年的時光，也見證了許多生命的開始與結束。'
            : cues.at(-4 + Number(name[0])).text,
        ].join(','),
      )
      .join('\n'),
)
if (!process.argv.includes('--text-only'))
  execFileSync(
    'ffmpeg',
    [
      '-v',
      'error',
      '-y',
      '-i',
      'picture.mp4',
      '-i',
      'mix.wav',
      '-i',
      'chapters.txt',
      '-map',
      '0:v:0',
      '-map',
      '1:a:0',
      '-map_chapters',
      '2',
      '-map_metadata',
      '2',
      '-metadata:s:a:0',
      'language=zho',
      '-c:v',
      'copy',
      '-c:a',
      'aac',
      '-b:a',
      '288k',
      '-movflags',
      '+faststart',
      'EightLights.mp4',
    ],
    { stdio: 'inherit' },
  )
