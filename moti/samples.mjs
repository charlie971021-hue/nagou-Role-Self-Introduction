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
  const composition = await selectComposition({ ...opts, id: 'Moti' })
  const frames = [
    31, 126, 271, 422, 592, 788, 896, 994, 1140, 1296, 1412, 1550, 1709, 1840,
    2008, 2199, 2311, 2467, 2579, 2660,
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
