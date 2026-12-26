import React, { useState, useRef, useEffect, useLayoutEffect } from 'react'
import {
  Composition,
  registerRoot,
  delayRender,
  continueRender,
  cancelRender,
  useCurrentFrame,
  staticFile,
  Audio,
  Sequence,
} from 'remotion'
import '@fontsource/noto-sans-tc/900.css'
import { lines, cues, profile, fps, cuts, mix, art } from './timeline.js'
import { paint } from './moon.js'
let loaded
async function prepare() {
  const text =
    '煙迷墨提狐狸少女深紫色長髮狐耳狐尾哥德和風洋裝微風月光美好的時光・' +
    profile.flat().join('') +
    cues.map((c) => c.text).join('')
  const imgs = {}
  await Promise.all([
    document.fonts.load('900 80px "Noto Sans TC"', text),
    ...Object.entries(art).map(async ([key, file]) => {
      if (!file) return
      const img = new Image()
      img.src = staticFile(file)
      await img.decode()
      imgs[key] = img
    }),
  ])
  return imgs
}
function Film() {
  const frame = useCurrentFrame(),
    ref = useRef(),
    [imgs, set] = useState()
  const gate = useRef()
  const [id] = useState(() => delayRender('Loading moon garden'))
  useEffect(() => {
    ;(loaded ??= prepare()).then(set).catch(cancelRender)
  }, [])
  useLayoutEffect(() => {
    if (!imgs) return
    paint(ref.current.getContext('2d'), frame / fps, imgs)
    if (!gate.current) {
      continueRender(id)
      gate.current = true
    }
  }, [frame, imgs, id])
  return (
    <>
      <canvas width={1920} height={1080} ref={ref} />
      {['music', 'fx'].map((k) => (
        <Audio key={k} name={k} src={staticFile(k + '.wav')} volume={mix[k]} />
      ))}
      {lines.map((l, i) => (
        <Sequence
          key={i}
          name={'煙迷墨提 ・ ' + l.cues[0][1]}
          from={Math.round(l.at * fps)}
          durationInFrames={Math.round(l.end * fps) - Math.round(l.at * fps)}
        >
          {l.file && <Audio volume={mix.voice} src={staticFile(l.file)} />}
        </Sequence>
      ))}
    </>
  )
}
registerRoot(() => (
  <Composition
    id="Moti"
    width={1920}
    height={1080}
    fps={fps}
    durationInFrames={cuts.at(-1) * fps}
    component={Film}
  />
))
