'use client'

import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react'
import { Button } from '../ui/Button'
import { onCalm, still } from './film'

/** Runs a silent film while it is on screen, and lets a person stop it. */
export function useLoop(video: RefObject<HTMLVideoElement | null>, media?: string) {
  const [can, allow] = useState(false)
  const [held, hold] = useState(false)
  useEffect(() => {
    const fits = matchMedia(media ?? 'all')
    const ask = () => allow(!still() && fits.matches)
    ask()
    fits.addEventListener('change', ask)
    const calm = onCalm(ask)
    return () => { fits.removeEventListener('change', ask); calm() }
  }, [media])
  // The still takes over again when the film no longer belongs here.
  useEffect(() => { if (!can) delete video.current?.dataset.on }, [video, can])
  useEffect(() => {
    const film = video.current
    if (!film || !can) return
    film.muted = true
    const watch = new IntersectionObserver(([entry]) => { if (entry?.isIntersecting && !held) film.play().catch(() => {}); else film.pause() }, { threshold: 0.05 })
    watch.observe(film)
    return () => { watch.disconnect(); film.pause() }
  }, [video, can, held])
  return { can, held, toggle: () => hold((now) => !now) }
}

/** Anything that moves by itself for more than five seconds needs a way to stop it. */
export function Hold({ can, held, toggle }: ReturnType<typeof useLoop>) {
  return can ? <Button tone="quiet" size="small" className="orb-hold" onClick={toggle}>{held ? 'Play the film' : 'Pause the film'}</Button> : null
}

/** The film itself: `src` without its ending. It is only fetched once it is about to play. */
export function Reel({ src, video }: { src: string; video: RefObject<HTMLVideoElement | null> }) {
  return (
    <video ref={video} muted loop playsInline preload="none" disablePictureInPicture aria-hidden="true" tabIndex={-1} onPlaying={(event) => { event.currentTarget.dataset.on = '' }}>
      <source src={`${src}.webm`} type={'video/webm; codecs="av01.0.08M.10"'} />
      <source src={`${src}.mp4`} type="video/mp4" />
    </video>
  )
}

type Props = {
  /** Path of the film without its ending, for example "/orbital/film/sun". */
  src: string
  /** Only play when this is true, for example "(width >= 56rem)". */
  media?: string
  /** Leave the button out only when the page has its own. */
  button?: boolean
  className?: string
  /** The still. It is there first, it carries the description, and it stays when the film does not play. */
  children: ReactNode
}

/** A still that comes to life while somebody is looking at it. */
export function Loop({ src, media, button = true, className, children }: Props) {
  const video = useRef<HTMLVideoElement>(null)
  const film = useLoop(video, media)
  return (
    <div className={['orb-loop', className].filter(Boolean).join(' ')}>
      {children}
      <Reel src={src} video={video} />
      {button && <Hold {...film} />}
    </div>
  )
}
