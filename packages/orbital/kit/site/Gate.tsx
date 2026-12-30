'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { between, fit, follow, onCalm, openFilm, quiet, still } from './film'
import { Hold, Reel, useLoop } from './Loop'

type Props = {
  /** What people arrive at. It is real content and works like any other part of the page. */
  beyond: ReactNode
  /** Called once, as soon as what lies beyond can be seen. A good moment to start a demonstration. */
  onSight?: () => void
  /** Gives the place behind the ring an address, for links on the page. */
  id?: string
  /** For a gate further down a page. Its picture then waits, and it starts below what stands before it. */
  later?: boolean
  /** The words in front of the ring. */
  children: ReactNode
}

const LOOP = '/orbital/film/orbit'
const THROUGH = '/orbital/film/through'
/** How much of its own picture the ring fills in the loop, and in the tall film for phones. */
const FILLS = 0.7154, FILLS_TALL = 0.94

/**
 * The first screen is a ring of glass. Scrolling opens it like an eye and takes you through it, into
 * the product. Without film, motion or script it is a still ring with the product underneath.
 */
export function Gate({ beyond, onSight, id, later, children }: Props) {
  const section = useRef<HTMLElement>(null)
  const surface = useRef<HTMLCanvasElement>(null)
  const rest = useRef<HTMLDivElement>(null)
  const words = useRef<HTMLDivElement>(null)
  const arrival = useRef<HTMLDivElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const loop = useLoop(video)
  const sight = useRef(onSight)
  useEffect(() => { sight.current = onSight })
  const told = useRef(false)
  const [turn, again] = useState(0)
  useEffect(() => onCalm(() => again((n) => n + 1)), [])

  useEffect(() => {
    const host = section.current!, canvas = surface.current!, calm = rest.current!, goal = arrival.current!, front = words.current!.parentElement!
    const tell = () => { if (!told.current) { told.current = true; sight.current?.() } }
    const watch = new IntersectionObserver(([entry]) => { if (entry?.isIntersecting) { watch.disconnect(); tell() } }, { threshold: 0.15 })
    // The still version: a ring, and the product as the next thing on the page. Nothing of the way through may stay behind.
    const settle = () => {
      host.dataset.still = ''
      for (const sign of ['data-ready', 'data-open', 'data-through']) host.removeAttribute(sign)
      host.style.removeProperty('--at')
      calm.style.opacity = goal.style.filter = ''
      canvas.width = 0
      watch.observe(goal)
    }
    if (still()) { settle(); return () => watch.disconnect() }
    delete host.dataset.still

    const tall = innerHeight > innerWidth
    let film: ReturnType<typeof openFilm> | undefined
    const track = () => host.offsetHeight - goal.offsetHeight
    let place = 0
    let ring = 0
    let was = 0

    const run = follow(host, track, (at, now) => {
      place = at
      host.style.setProperty('--at', at.toFixed(4))
      host.toggleAttribute('data-open', at > 0.09)
      // Once through, what lies beyond is an ordinary part of the page again. A browser keeps the view steady when
      // something grows, but never by holding on to a sticky element.
      host.toggleAttribute('data-through', -host.getBoundingClientRect().top >= track())
      host.dataset.ready = ''
      if (at > 0.06) tell()
      const head = film?.head
      const { pen, w, h } = fit(canvas, tall ? 1000 : 1600)
      if (!pen) return false
      const { backgroundColor } = getComputedStyle(host)
      pen.globalAlpha = 1
      pen.clearRect(0, 0, w, h)
      pen.fillStyle = backgroundColor

      const got = head && film!.frame(Math.round(at * (head.sizes.length - 1)))
      const goes = !!got && at > 0.002
      ring = Math.min(1, Math.max(0, ring + (goes ? 1 : -1) * Math.min(64, now - was) / 160))
      was = now
      if (!head || !got) {
        // The film is still on its way. The wall fades instead, so nobody scrolls into nothing.
        const fade = 1 - between(at, 0.2, 0.5)
        calm.style.opacity = String(fade)
        goal.style.filter = ''
        pen.globalAlpha = fade
        pen.fillRect(0, 0, w, h)
        return false
      }
      calm.style.opacity = String(1 - ring)
      // A lens cannot hold both sharp. What lies beyond comes into focus as the ring leaves the picture.
      const soft = goes ? (1 - between(at, 0.45, 0.86)) * (tall ? 6 : 10) : 0
      goal.style.filter = soft > 0.05 ? `blur(${soft.toFixed(1)}px)` : ''

      // The picture starts where the loop stands and grows until it fills the window.
      const shape = head.width / head.height
      const start = calm.offsetWidth * (tall ? FILLS / FILLS_TALL : 1)
      const full = Math.max(w, h * shape)
      const come = between(at, 0, 0.42)
      const wide = start * (full / start) ** come, high = wide / shape
      const x = calm.offsetLeft + (w / 2 - calm.offsetLeft) * come - wide / 2
      const y = calm.offsetTop + (h / 2 - calm.offsetTop) * come - high / 2

      // Everything outside the ring is wall. Inside it the wall gives way to what lies beyond.
      const rim = head.edge?.[got.index] ?? []
      const hole = () => { for (let i = 0; i < rim.length; i += 2) pen[i ? 'lineTo' : 'moveTo'](x + rim[i]! / 1000 * wide, y + rim[i + 1]! / 1000 * high); pen.closePath() }
      pen.beginPath()
      pen.rect(0, 0, w, h)
      hole()
      pen.fill('evenodd')
      pen.globalAlpha = 1 - between(at, 0.07, 0.3)
      pen.beginPath()
      hole()
      pen.fill()
      pen.globalAlpha = ring
      pen.drawImage(got.bitmap, x, y, wide, high)
      return ring > 0 && ring < 1
    })

    let gone = false
    const wait = quiet(() => {
      film = openFilm(`${THROUGH}${tall ? '-tall' : ''}.film`, run.wake)
      // A film that never arrives is no reason to keep people waiting: the page becomes the still one.
      film.ready.catch(() => { if (gone) return; run.stop(); settle() })
    })
    // Someone who moves with the keyboard never lands on something they cannot see.
    const reach = () => { if (place < 0.98) scrollTo({ top: scrollY + host.getBoundingClientRect().top + track() + 1, behavior: 'instant' }) }
    const back = (event: FocusEvent) => {
      if (!(event.target as Element).matches(':focus-visible')) return
      const go = () => {
        const { top } = host.getBoundingClientRect()
        if (host.isConnected && (top > 1 || -top > track() * 0.05)) scrollTo({ top: scrollY + top, behavior: 'instant' })
      }
      go()
      // The browser brings the focus into view by itself, and further down a page that can open the ring.
      requestAnimationFrame(go)
    }
    goal.addEventListener('focusin', reach)
    front.addEventListener('focusin', back)
    return () => {
      gone = true
      wait()
      watch.disconnect()
      run.stop()
      film?.close()
      goal.style.filter = ''
      goal.removeEventListener('focusin', reach)
      front.removeEventListener('focusin', back)
      delete host.dataset.ready
    }
  }, [turn])

  return (
    <section ref={section} className="orb-gate" data-later={later || undefined}>
      {id && <span id={id} className="orb-gate-mark" />}
      <div className="orb-gate-stage">
        <canvas ref={surface} aria-hidden="true" />
        <div ref={rest} className="orb-gate-rest orb-loop">
          <picture>
            <source type="image/avif" srcSet={`${LOOP}-first.avif`} />
            <img src={`${LOOP}-first.webp`} width={1600} height={1000} alt="" {...(later ? { loading: 'lazy' as const } : { fetchPriority: 'high' as const })} />
          </picture>
          <Reel src={LOOP} video={video} />
        </div>
        <div ref={words} className="orb-gate-words">{children}</div>
        <Hold {...loop} />
      </div>
      <div className="orb-gate-room">
        <div ref={arrival} className="orb-gate-beyond">{beyond}</div>
      </div>
    </section>
  )
}
