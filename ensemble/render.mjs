// Local frame farm. Each process draws the original Remotion canvas at a new source time.
import { createServer } from 'node:http'
import {
  readFileSync,
  existsSync,
  mkdirSync,
  writeFileSync,
  renameSync,
  mkdtempSync,
} from 'node:fs'
import { spawn } from 'node:child_process'
import { tmpdir } from 'node:os'
import { frames, reels, cues, colors, names, portraits } from './edit.mjs'
import { extname } from 'node:path'
import { fileURLToPath } from 'node:url'
process.chdir(fileURLToPath(new URL('../', import.meta.url)))
let [start = '0', end = frames, n = 3, folder = 'ensemble/out/frames'] =
  process.argv.slice(2)
mkdirSync(folder, { recursive: true })
const path = (i) => folder + '/' + String(i).padStart(5, '0') + '.jpg'
let jobs = start.includes(',')
  ? start.split(',').map(Number)
  : Array.from({ length: end - start }, (_, j) => Number(start) + j)
// A cached frame with an earlier burned-in caption must be repainted.
const stamp = folder + '/captions.json'
const previous = existsSync(stamp)
  ? JSON.parse(readFileSync(stamp, 'utf8'))
  : []
function markComplete() {
  if (start === '0' && Number(end) === frames) {
    writeFileSync(stamp + '.tmp', JSON.stringify(cues))
    renameSync(stamp + '.tmp', stamp)
  }
}
const changed = new Set()
for (const i of new Set([...previous.keys(), ...cues.keys()])) {
  if (JSON.stringify(previous[i]) === JSON.stringify(cues[i])) continue
  for (const q of [previous[i], cues[i]]) {
    if (q)
      for (let j = Math.floor(q.start * 60); j <= Math.ceil(q.end * 60); j++)
        changed.add(j)
  }
}

jobs = jobs.filter((i) => changed.has(i) || !existsSync(path(i)))

const total = jobs.length
const js = [
  'src/paint',
  'sena/src/palace',
  'bubu/src/pop',
  'kuro/src/nocturne',
  'rico/src/patisserie',
  'moti/src/moon',
  'yuemeng/src/storybook',
]
  .flatMap((x) => [x, x.replace(/[^/]+$/, 'timeline')])
  .map((x) => x + '.js')
  .concat(['ensemble/film.mjs', 'ensemble/finale.mjs', 'ensemble/edit.mjs'])
const glyphs =
  [
    ...new Set(
      js.flatMap((x) => readFileSync(x, 'utf8').match(/[^\x00-\x7f]/g) || []),
    ),
  ].join('') + '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'
writeFileSync(
  'ensemble/out/cut.json',
  JSON.stringify({ frames, reels, cues, colors, names, portraits }, null, 2),
)
if (!jobs.length) {
  markComplete()
  process.exit(0)
}
const html = `<!doctype html><meta charset=utf-8><link rel="stylesheet" href="/node_modules/@fontsource/noto-sans-tc/900.css">
<link rel="stylesheet" href="/node_modules/@fontsource/fredoka/latin-700.css">
<canvas width=1920 height=1080></canvas><script type=module>
const report=e=>fetch('/error',{method:'POST',body:String(e.stack||e)})
window.onunhandledrejection=e=>report(e.reason)
try{const {load,render}=await import('/ensemble/film.mjs')
await load()
const canvas=document.querySelector('canvas'),c=canvas.getContext('2d',{alpha:false,willReadFrequently:true})
let id=await(await fetch('/next')).text()
while(id!==''){
 c.reset();render(c,+id)
 const blob=await new Promise(r=>canvas.toBlob(r,'image/jpeg',.965))
 id=await(await fetch('/frame/'+id,{method:'POST',body:blob})).text()
}
}catch(e){report(e)}</script>`
let completed = 0,
  started = Date.now(),
  children = []
function stop(code) {
  for (const p of children) p.kill()
  process.exit(code)
}
process.on('SIGINT', () => stop(1))
process.on('SIGTERM', () => stop(1))
const server = createServer(async (req, res) => {
  const url = req.url.slice(1)
  if (process.env.DEBUG) console.log(url)
  res.setHeader('cache-control', 'no-store')
  if (url === '') return res.end(html)
  if (url === 'glyphs') return res.end(glyphs)
  if (url === 'next' || url === 'error' || /^frame\/\d+$/.test(url)) {
    const bytes = []
    for await (const chunk of req) bytes.push(chunk)
    if (url === 'error') {
      console.error(Buffer.concat(bytes).toString())
      stop(1)
    }
    if (url.startsWith('frame/')) {
      const file = path(Number(url.slice(6)))
      writeFileSync(file + '.tmp', Buffer.concat(bytes))
      renameSync(file + '.tmp', file)
      completed++
      if (completed % 150 === 0 || completed === total)
        console.log(
          completed,
          total,
          Math.round(((1000 * completed) / (Date.now() - started)) * 10) / 10,
          'fps',
          file,
        )
      if (completed === total) {
        markComplete()
        stop(0)
      }
    }
    return res.end(String(jobs.shift() ?? ''))
  }
  if (
    !js.includes(url) &&
    !/^([a-z]+\/)?public\/[a-z]+\.png$/.test(url) &&
    !/^node_modules\/@fontsource\/[\w-]+\/(files\/)?[\w.-]+\.(css|woff2?)$/.test(
      url,
    )
  ) {
    res.statusCode = 404
    return res.end()
  }
  res.setHeader(
    'Content-Type',
    { '.css': 'text/css', '.png': 'image/png', '.woff2': 'font/woff2' }[
      extname(url)
    ] || 'text/javascript',
  )
  res.end(readFileSync(url))
})
server.listen(0, '127.0.0.1', () => {
  for (let j = 0; j < Math.min(total, n); j++)
    children.push(
      spawn(
        process.env.CHROME || 'chromium',
        [
          '--headless',
          '--no-sandbox',
          '--disable-gpu',
          '--disable-dev-shm-usage',
          '--no-first-run',
          '--disable-background-networking',
          '--disable-background-timer-throttling',
          '--user-data-dir=' + mkdtempSync(tmpdir() + '/lights-'),
          'http://127.0.0.1:' + server.address().port + '/',
        ],
        { stdio: 'ignore' },
      ),
    )
})
