import { bundle } from '@remotion/bundler'
import { selectComposition, renderStill, openBrowser } from '@remotion/renderer'
import { existsSync } from 'node:fs'
const browserExecutable = existsSync('/usr/bin/chromium')
  ? '/usr/bin/chromium'
  : null
const serveUrl = await bundle({ entryPoint: 'src/index.jsx' })
const puppeteerInstance = await openBrowser('chrome', { browserExecutable })
try {
  const opts = { serveUrl, browserExecutable, puppeteerInstance }
  const composition = await selectComposition({ ...opts, id: 'FoxClub' })
  const frames = [
    133, 303, 476, 624, 840, 1149, 1490, 1656, 1755, 1888, 2165, 2369, 2538,
    2655,
  ]
  while (frames.length)
    await Promise.all(
      frames
        .splice(0, 3)
        .map((frame) =>
          renderStill({
            ...opts,
            composition,
            frame,
            output: 'out/check-' + String(frame).padStart(4, '0') + '.png',
            scale: 0.3333333333333333,
          }),
        ),
    )
} finally {
  await puppeteerInstance.close({ silent: true })
}
