import React, { useState, useRef, useEffect } from 'react'
import {
  registerRoot,
  Composition,
  useCurrentFrame,
  delayRender,
  continueRender,
  cancelRender,
  staticFile,
  Sequence,
  Audio,
} from 'remotion'
import '@fontsource/noto-sans-tc/900.css'
import '@fontsource/fredoka/latin-700.css'
import { art, lines, fps, cuts, mix, cues } from './timeline.js'
import { paint } from './paint.js'
let assets
async function prepare() {
  const glyphs =
    '奈語宇俱樂部妮依珍羽維狸白色小狐狸人類形態出發囉實際年齡身高歲簡稱：生日月粉絲名稱遊戲故事冒險變！' +
    cues.map((c) => c.text).join('')
  await Promise.all([
    document.fonts.load('900 60px "Noto Sans TC"', glyphs),
    document.fonts.load('700 60px Fredoka', 'ABC0123'),
  ])
  const images = {}
  await Promise.all(
    Object.entries(art).map(async ([id, path]) => {
      if (!path) return
      const img = new Image()
      img.src = staticFile(path)
      await img.decode()
      images[id] = img
    }),
  )
  return images
}
function Film() {
  const ref = useRef(null),
    frame = useCurrentFrame()
  const [handle] = useState(() => delayRender('Fonts and illustration layers'))
  const [images, setImages] = useState(null)
  useEffect(() => {
    ;(assets ??= prepare()).then(setImages).catch(cancelRender)
  }, [])
  React.useLayoutEffect(() => {
    if (images) {
      paint(ref.current.getContext('2d'), frame / fps, images)
      if (handle !== null) continueRender(handle)
    }
  }, [images, frame, handle])
  return (
    <>
      <canvas width={1920} height={1080} ref={ref} />
      {['music', 'fx'].map(
        (k) =>
          mix[k] > 0 && (
            <Audio
              key={k}
              name={k}
              src={staticFile(k + '.wav')}
              volume={mix[k]}
            />
          ),
      )}
      {lines.map(({ who, at, end, file }, i) => (
        <Sequence
          key={i}
          name={who + ' ' + (i + 1)}
          from={Math.round(at * fps)}
          durationInFrames={Math.round(end * fps) - Math.round(at * fps)}
        >
          {file && <Audio src={staticFile(file)} volume={mix[who]} />}
        </Sequence>
      ))}
    </>
  )
}
registerRoot(() => (
  <Composition
    id="FoxClub"
    component={Film}
    width={1920}
    height={1080}
    fps={fps}
    durationInFrames={fps * cuts.at(-1)}
  />
))
