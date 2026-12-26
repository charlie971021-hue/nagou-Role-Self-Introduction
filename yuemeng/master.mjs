// Mix the six optional takes without re-encoding the Remotion picture.
// The picture must have been rendered with the same shot and caption timing.
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync } from 'node:fs'
import { lines, mix, cuts, fps } from './src/timeline.js'
import { resolve } from 'node:path'
import assert from 'node:assert/strict'
const duration = cuts.at(-1)
const probe = (file, stream) =>
  JSON.parse(
    execFileSync('ffprobe', [
      '-v',
      'error',
      '-select_streams',
      stream,
      '-show_streams',
      '-of',
      'json',
      file,
    ]),
  ).streams[0]
const picture = process.argv[2] || 'out/picture.mp4'
const output = process.argv[3] || 'out/Yuemeng.mp4'
assert.notEqual(
  resolve(output),
  resolve(picture),
  'Choose a separate output file',
)
const v = probe(picture, 'v:0')
assert.equal(Number(v.nb_frames), duration * fps)
assert.equal(v.r_frame_rate, fps + '/1')
const args = [
  '-y',
  '-loglevel',
  'error',
  '-i',
  picture,
  '-i',
  'public/music.wav',
  '-i',
  'public/fx.wav',
]
const filters = [],
  dialogue = []
const frameTime = (s) => Math.round(s * fps) / fps
for (const [i, line] of lines.entries()) {
  if (!line.file) continue
  const filename = 'public/' + line.file
  if (!existsSync(filename)) throw Error('Missing take: ' + filename)
  const a = probe(filename, 'a:0')
  const start = frameTime(line.at),
    end = frameTime(line.end)
  if (!a || !(Number(a.duration) <= end - start + 0.00001)) {
    throw Error(
      filename +
        ' exceeds its ' +
        (end - start).toFixed(3) +
        ' s cue or has no readable duration. Adjust timeline and render again.',
    )
  }
  const j = dialogue.length
  args.push('-i', filename)
  filters.push(
    '[' +
      (j + 3) +
      ':a]aresample=48000,aformat=channel_layouts=stereo,volume=' +
      mix.voice +
      ',adelay=' +
      Math.round(48000 * start) +
      'S:all=1[v' +
      i +
      ']',
  )
  dialogue.push({ i, start, end })
}
const duck = dialogue.map(
  ({ start, end }) =>
    'max(0,min(1,min((t-' + start + '+0.17)/0.17,(' + end + '+0.32-t)/0.32)))',
)
const level = duck.length
  ? "'" + mix.music + '*(1-0.4*min(1,' + duck.join('+') + "))':eval=frame"
  : mix.music
filters.push(
  '[1:a]volume=' + level + '[music]',
  '[2:a]volume=' + mix.fx + '[fx]',
)
filters.push(
  '[music][fx]' +
    dialogue.map((d) => '[v' + d.i + ']').join('') +
    'amix=inputs=' +
    (dialogue.length + 2) +
    ':duration=first:normalize=0[master]',
)
args.push(
  '-filter_complex',
  filters.join(';'),
  '-map',
  '0:v:0',
  '-map',
  '[master]',
  '-c:v',
  'copy',
  '-c:a',
  'aac',
  '-b:a',
  '256k',
  '-ar',
  '48000',
  '-movflags',
  '+faststart',
  output,
)
mkdirSync('out', { recursive: true })
execFileSync('ffmpeg', args, { stdio: 'inherit' })
console.log(output, '—', dialogue.length, 'voice takes')
