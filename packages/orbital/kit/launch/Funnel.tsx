'use client'

import { useEffect } from 'react'
import { counter, declined, onSaid, type Batch, type Said } from './count'

type Props = {
  /** Where to send the counts: your own server, which passes them to `collect`. Without it nothing is counted. */
  endpoint?: string
  /** For a page that shows what would be sent. */
  onBatch?: (batch: Batch) => void
  onSaid?: (said: Said) => void
}

/**
 * Put it once on a page. Mark a section with data-reach="pricing" to count who gets there, and
 * a control with data-try="demo" to count who uses it.
 */
export function Funnel({ endpoint, onBatch, onSaid: hear }: Props) {
  useEffect(() => {
    if ((!endpoint && !onBatch && !hear) || declined(navigator as Navigator & { globalPrivacyControl?: boolean })) return
    const count = counter({
      page: location.pathname,
      arms: () => (window as { orbitalArms?: Batch['arms'] }).orbitalArms ?? {},
      // Plain text, so the browser may send it while the page is closing without asking the server first.
      send: (batch) => { onBatch?.(batch); if (endpoint) navigator.sendBeacon(endpoint, JSON.stringify(batch)) },
    })
    const take = (said: Said) => { hear?.(said); count.add(said) }
    take({ name: 'seen', place: '' })
    const off = onSaid(take)
    const watch = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) { watch.unobserve(e.target); take({ name: 'reached', place: (e.target as HTMLElement).dataset.reach! }) }
    }, { rootMargin: '-35% 0px -35% 0px' })
    document.querySelectorAll('[data-reach]').forEach((e) => watch.observe(e))
    // A press made by a script is not a visitor.
    const press = (event: MouseEvent) => { const on = event.isTrusted && (event.target as Element).closest<HTMLElement>('[data-try]'); if (on) take({ name: 'tried', place: on.dataset.try! }) }
    const leave = () => { if (document.visibilityState === 'hidden') count.flush() }
    document.addEventListener('click', press)
    document.addEventListener('visibilitychange', leave)
    return () => { count.flush(); off(); watch.disconnect(); document.removeEventListener('click', press); document.removeEventListener('visibilitychange', leave) }
  }, [endpoint, onBatch, hear])
  return null
}
