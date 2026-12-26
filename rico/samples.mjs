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
  const composition = await selectComposition({ ...opts, id: 'Rico' })
  const frames = [
    32, 110, 286, 409, 590, 730, 832, 955, 1140, 1244, 1390, 1566, 1735, 1850,
    2015, 2225, 2312, 2454, 2540, 2650,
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
