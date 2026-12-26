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
  const composition = await selectComposition({ ...opts, id: 'Yuemeng' })
  const frames = [
    27, 110, 279, 423, 497, 585, 727, 890, 1024, 1145, 1247, 1363, 1520, 1650,
    1828, 2004, 2189, 2350, 2540, 2664,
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
