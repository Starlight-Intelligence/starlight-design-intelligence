'use client'

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { fit, follow, onCalm, openFilm, quiet, still } from './film'

export type Moment = { /** Where in the film it belongs, from 0 to 1. */ at: number; when: string; what: string }

type Props = {
  /** Path of the film without its ending. A second film named "-tall" is made for phones. */
  src: string
  /** What the first picture shows. */
  alt: string
  moments: Moment[]
  /** Where the eye should stay when the window is narrower than the picture, as a percentage from the left. */
  focus?: number
  /** Gives the moments an address, for links on the page. */
  id?: string
  /** The words of the first screen. */
  children: ReactNode
  /** The words that stand on the last picture. */
  close?: ReactNode
  /** What rises over the last picture and covers those words. */
  end?: ReactNode
  /** Say so when the last picture is dark. The closing words are then light, and the room behind them is dark even without the film. */
  dark?: boolean
}

/** A film that stays in place and moves with the scroll, while short lines of text come and go beside it. */
export function Film({ src, alt, moments, focus = 62, id, children, close, end, dark }: Props) {
  const section = useRef<HTMLElement>(null)
  const surface = useRef<HTMLCanvasElement>(null)
  const middle = useRef<HTMLOListElement>(null)
  const [turn, again] = useState(0)
  useEffect(() => onCalm(() => again((n) => n + 1)), [])

  useEffect(() => {
    const host = section.current!, canvas = surface.current!
    // The still version. Nothing the film has set may stay behind.
    const settle = () => {
      host.dataset.still = ''
      if (dark) host.dataset.bar = ''
      delete host.dataset.over
      delete host.dataset.ready
      delete canvas.dataset.on
    }
    if (still()) { settle(); return }
    delete host.dataset.still
    const tall = innerHeight > innerWidth
    let film: ReturnType<typeof openFilm> | undefined
    let gone = false
    let shown = 0, before = -1, then = 0, waited = 0
    host.dataset.ready = ''
    // The film is over where the moments are.
    const track = () => middle.current!.offsetTop + middle.current!.offsetHeight - innerHeight
    const run = follow(host, track, (at, now) => {
      host.style.setProperty('--at', at.toFixed(4))
      // The closing words come when their place is reached, with or without the film.
      const over = at > 0.9
      host.toggleAttribute('data-over', over)
      if (dark) host.dataset.bar = over ? 'meridian' : ''
      const head = film?.head
      if (!film || !head) return false
      // Between two frames only while it moves. At rest it settles on a whole one, so nothing is seen twice.
      const exact = at * (head.sizes.length - 1), rests = at === before, passed = Math.min(64, now - then)
      const goal = rests ? Math.round(exact) : exact
      shown = rests ? goal + (shown - goal) * Math.exp(-passed / 110) : goal
      if (Math.abs(goal - shown) < 0.02) shown = goal
      before = at
      then = now
      const i = Math.floor(shown), rest = shown - i
      const got = film.frame(i)
      // The closing words are light. If the dark picture behind them is still missing after a moment, the room goes dark without it.
      const late = !!dark && over && (!got || Math.abs(got.index - i) > 2)
      waited = late ? waited + passed : 0
      if (waited > 250) delete canvas.dataset.on
      if (!got || waited > 250) return late && waited <= 250
      const { pen, w, h } = fit(canvas, head.width)
      if (!pen) return false
      const scale = Math.max(w / head.width, h / head.height)
      const wide = head.width * scale, high = head.height * scale
      const x = (w - wide) * (tall ? 0.5 : focus / 100), y = (h - high) / 2
      pen.globalAlpha = 1
      pen.drawImage(got.bitmap, x, y, wide, high)
      // Slow light needs few frames: the next one is laid over this one as far as the moment asks for it.
      const next = rest > 0.02 ? film.frame(i + 1) : null
      if (next?.index === i + 1) { pen.globalAlpha = rest; pen.drawImage(next.bitmap, x, y, wide, high) }
      canvas.dataset.on = ''
      return !rests || shown !== goal
    })
    const wait = quiet(() => {
      film = openFilm(`${src}${tall ? '-tall' : ''}.film`, run.wake)
      film.ready.catch(() => { if (gone) return; run.stop(); settle() })
    })
    return () => { gone = true; wait(); run.stop(); film?.close(); delete host.dataset.ready }
  }, [src, focus, dark, turn])

  return (
    <section ref={section} className="orb-film" data-bar={dark ? '' : undefined} style={{ '--focus': `${focus}%` } as CSSProperties}>
      <div className="orb-film-stage">
        <picture>
          <source media="(orientation: portrait)" type="image/avif" srcSet={`${src}-tall-first.avif`} />
          <source media="(orientation: portrait)" type="image/webp" srcSet={`${src}-tall-first.webp`} />
          <source type="image/avif" srcSet={`${src}-first.avif`} />
          <img src={`${src}-first.webp`} width={1600} height={1000} alt={alt} fetchPriority="high" />
        </picture>
        <canvas ref={surface} aria-hidden="true" />
      </div>
      <div className="orb-film-flow">
        <div className="orb-film-words">{children}</div>
        <ol ref={middle} className="orb-film-moments" id={id}>
          {moments.map((m) => (
            <li key={m.when} style={{ '--when': m.at } as CSSProperties}>
              <div>
                <h2>{m.when}</h2>
                <p>{m.what}</p>
              </div>
            </li>
          ))}
        </ol>
        {(close || end) && (
          <div className="orb-film-end" data-dark={dark || undefined}>
            <div>
              {close && <div className="orb-film-close"><div>{close}</div></div>}
              {end && <div className="orb-film-over">{end}</div>}
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
