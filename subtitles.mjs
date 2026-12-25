import { writeFileSync } from 'node:fs'
import { cues, lines, fps } from './src/timeline.js'
const stamp = (t) =>
  new Date((Math.ceil(t * fps - 1e-6) * 1000) / fps)
    .toISOString()
    .slice(11, 23)
    .replace('.', ',')
writeFileSync(
  'FoxClub.srt',
  cues
    .map(({ text, start, end }, i) =>
      [i + 1, stamp(start) + ' --> ' + stamp(end), text, ''].join('\n'),
    )
    .join('\n'),
)
writeFileSync(
  'voice.csv',
  '\uFEFF角色,預定檔名,起點秒,終點秒,秒數,台詞\n' +
    lines
      .map(({ who, at, end, cues }, i) =>
        [
          who,
          'voice/' + (who === '奈羽' ? 'yu' : 'li') + '-0' + (i + 1) + '.wav',
          at,
          end,
          (end - at).toFixed(2),
          cues.map((c) => c[1]).join(''),
        ].join(','),
      )
      .join('\n'),
)
