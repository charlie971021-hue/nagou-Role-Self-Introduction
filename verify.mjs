import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { fps, cuts } from './src/timeline.js'
const input = 'out/FoxClub.mp4'
const { streams } = JSON.parse(
  execFileSync('ffprobe', [
    '-v',
    'error',
    '-show_streams',
    '-of',
    'json',
    input,
  ]),
)
const v = streams.find((s) => s.codec_type === 'video')
const a = streams.find((s) => s.codec_type === 'audio')
assert.deepEqual(
  [
    v.codec_name,
    v.width,
    v.height,
    v.r_frame_rate,
    Number(v.duration),
    Number(v.nb_frames),
  ],
  ['h264', 1920, 1080, fps + '/1', cuts.at(-1), fps * cuts.at(-1)],
)
assert.equal(a.codec_name, 'aac')
assert.equal(a.channels, 2)
assert.ok(Math.abs(Number(a.duration) - cuts.at(-1)) < 0.08)
console.log(
  'H.264',
  v.width,
  v.height,
  v.r_frame_rate,
  v.nb_frames,
  v.duration,
  's',
  'AAC',
  a.channels,
  a.sample_rate,
  a.duration,
  's',
)
execFileSync(
  'ffmpeg',
  ['-v', 'error', '-xerror', '-i', input, '-f', 'null', '-'],
  { stdio: 'inherit' },
)
console.log('Full decode passed')
