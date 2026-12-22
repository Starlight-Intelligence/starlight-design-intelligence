'use client'

import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react'
import { fit, follow, openFilm, quiet, still } from './film'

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
  /** What rises over the last picture. */
  end: ReactNode
}

/** A film that stays in place and moves with the scroll, while short lines of text come and go beside it. */
export function Film({ src, alt, moments, focus = 62, id, children, end }: Props) {
  const section = useRef<HTMLElement>(null)
  const surface = useRef<HTMLCanvasElement>(null)
  const last = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const host = section.current!, canvas = surface.current!
    if (still()) { host.dataset.still = ''; return }
    const tall = innerHeight > innerWidth
    let film: ReturnType<typeof openFilm> | undefined
    let gone = false
    host.dataset.ready = ''
    // The film is over at the moment the last part starts to rise.
    const track = () => last.current!.offsetTop - innerHeight
    const run = follow(host, track, (at) => {
      host.style.setProperty('--at', at.toFixed(4))
      const head = film?.head
      if (!film || !head) return false
      const exact = at * (head.sizes.length - 1), i = Math.floor(exact), rest = exact - i
      const got = film.frame(i)
      if (!got) return false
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
      return false
    })
    const wait = quiet(() => {
      film = openFilm(`${src}${tall ? '-tall' : ''}.film`, run.wake)
      film.ready.catch(() => { if (gone) return; run.stop(); host.dataset.still = '' })
    })
    return () => { gone = true; wait(); run.stop(); film?.close(); delete host.dataset.ready }
  }, [src, focus])

  return (
    <section ref={section} className="orb-film" style={{ '--focus': `${focus}%` } as CSSProperties}>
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
        <ol className="orb-film-moments" id={id}>
          {moments.map((m) => (
            <li key={m.when} style={{ '--when': m.at } as CSSProperties}>
              <div>
                <h2>{m.when}</h2>
                <p>{m.what}</p>
              </div>
            </li>
          ))}
        </ol>
        <div ref={last} className="orb-film-end">{end}</div>
      </div>
    </section>
  )
}
