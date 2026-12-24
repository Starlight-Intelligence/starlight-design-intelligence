'use client'

import { useEffect, useRef } from 'react'
import { Hold, Reel, useLoop } from './Loop'

/** One film drawn twice, so half of the ring can pass behind the words and half in front of them. */
export function CrossingFilm({ src }: { src: string }) {
  const video = useRef<HTMLVideoElement>(null)
  const far = useRef<HTMLCanvasElement>(null)
  const near = useRef<HTMLCanvasElement>(null)
  const film = useLoop(video)

  useEffect(() => {
    const reel = video.current!
    const host = reel.closest<HTMLElement>('.orb-crossing')!
    let gone = false
    const paint = () => {
      if (gone || !reel.videoWidth) return
      for (const canvas of [far.current!, near.current!]) {
        if (canvas.width !== reel.videoWidth) { canvas.width = reel.videoWidth; canvas.height = reel.videoHeight }
        canvas.getContext('2d')?.drawImage(reel, 0, 0)
      }
      host.dataset.film = ''
      if (!reel.paused) next()
    }
    const next = () => { if ('requestVideoFrameCallback' in reel) reel.requestVideoFrameCallback(paint); else requestAnimationFrame(paint) }
    reel.addEventListener('playing', next)
    return () => { gone = true; reel.removeEventListener('playing', next); delete host.dataset.film }
  }, [])

  return (
    <>
      <div className="orb-crossing-reel"><Reel src={src} video={video} /></div>
      <canvas ref={far} className="orb-ring" data-side="far" data-film="" aria-hidden="true" />
      <canvas ref={near} className="orb-ring" data-side="near" data-film="" aria-hidden="true" />
      <Hold {...film} />
    </>
  )
}
