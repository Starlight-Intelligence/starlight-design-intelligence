'use client'

import { useLayoutEffect, useRef, type ReactNode, type RefObject } from 'react'

/**
 * When the thing a person just used goes away, the focus goes to what took its place, and not back to
 * the top of the page. Mark that place with `data-outcome` and `tabIndex={-1}`, in the same parent.
 */
export function useHandOver(box: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const here = box.current
    return () => {
      if (!here?.contains(document.activeElement)) return
      // Its own wrapper may go with it, so remember a few places around it and take the nearest that stays.
      const rooms: HTMLElement[] = []
      for (let at = here.parentElement; at && rooms.length < 3; at = at.parentElement) rooms.push(at)
      // The new part is only there once this change is finished.
      setTimeout(() => {
        const lost = !document.activeElement || document.activeElement === document.body
        if (lost) show(rooms.find((room) => room.isConnected)?.querySelector<HTMLElement>('[data-outcome]'))
      })
    }
  }, [box])
}

/** Moves the focus, and moves the page only when the place cannot be seen at all. */
export function show(place: HTMLElement | null | undefined) {
  if (!place) return
  place.focus({ preventScroll: true })
  const { top, bottom } = place.getBoundingClientRect()
  if (bottom < 0 || top > innerHeight) place.scrollIntoView({ block: 'nearest' })
}

/** One sentence in the place of a decision, for the time before the next part is there. It takes the focus over and hands it on. */
export function Outcome({ className, children }: { className?: string; children: ReactNode }) {
  const box = useRef<HTMLParagraphElement>(null)
  useHandOver(box)
  return <p ref={box} className={['orb-outcome', className].filter(Boolean).join(' ')} data-outcome="" tabIndex={-1}>{children}</p>
}
