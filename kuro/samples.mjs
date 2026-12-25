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
  const composition = await selectComposition({ ...opts, id: 'Kuro' })
  const frames = [
    20, 130, 310, 412, 588, 790, 980, 1170, 1315, 1450, 1590, 1760, 1880, 2010,
    2250, 2480, 2590, 2650,
  ]
  while (frames.length)
    await Promise.all(
      frames.splice(0, 3).map((frame) =>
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
