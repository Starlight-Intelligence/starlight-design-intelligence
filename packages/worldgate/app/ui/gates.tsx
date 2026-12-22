'use client'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { type CSSProperties, type MouseEvent, useEffect, useRef, useState } from 'react'

// Positions are shares of the picture, so the gates stay under the pointer at any size.
const GATES = [
  { href: '/product', label: 'An AI product', art: '/art/gate-city.webp', box: { left: '9.4%', top: '22%', width: '14%', height: '50%' }, origin: '16.4% 45%' },
  { href: '/author', label: 'A fantasy author', art: '/art/gate-castle.webp', box: { left: '42.4%', top: '18.5%', width: '15.2%', height: '50%' }, origin: '50% 42%' },
  { href: '/game', label: 'A game', art: '/art/gate-forest.webp', box: { left: '76.8%', top: '23.5%', width: '13.4%', height: '51%' }, origin: '83.5% 48%' },
]

export function Gates() {
  const router = useRouter()
  const [entering, setEntering] = useState<string | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => {
    GATES.forEach((g) => router.prefetch(g.href))
    // Coming back with the browser button should find the gates at rest.
    const rest = () => setEntering(null)
    window.addEventListener('pageshow', rest)
    return () => {
      window.removeEventListener('pageshow', rest)
      clearTimeout(timer.current)
    }
  }, [router])
  const enter = (e: MouseEvent, gate: (typeof GATES)[number]) => {
    clearTimeout(timer.current)
    // A key press reports no click count. Those visitors go straight in.
    if (e.detail === 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setEntering(null)
      return
    }
    e.preventDefault()
    setEntering(gate.origin)
    timer.current = setTimeout(() => router.push(gate.href), 820)
  }
  return (
    <section className="gates" data-entering={entering ? '' : undefined} aria-label="Three gates">
      <div className="scene" style={{ transformOrigin: entering ?? undefined } as CSSProperties}>
        <Image src="/art/gates.webp" alt="Three stone gates stand in still water. One opens on a city at night, one on a castle above the clouds, one on a glowing forest." fill priority sizes="(max-width: 760px) 1px, 100vw" />
        {GATES.map((g) => <Link key={g.href} className="gate" href={g.href} style={g.box} onClick={(e) => enter(e, g)}><span>{g.label}</span></Link>)}
      </div>
      <div className="gates-copy">
        <h1>Every world needs a way in.</h1>
        <p>Worldgate is three finished websites with their source code: one for a fantasy author, one for a game, one for an AI product. Pick a gate and walk around.</p>
        <div className="wg-actions">
          <a className="wg-button" href="#list">Join the waiting list</a>
          <Link className="wg-button" data-kind="quiet" href="/parts">See every part</Link>
        </div>
      </div>
      <ul className="gate-stack">
        {GATES.map((g) => <li key={g.href}><Link href={g.href}><Image src={g.art} alt="" width={722} height={1050} sizes="(max-width: 760px) 33vw, 240px" /><span>{g.label}</span></Link></li>)}
      </ul>
    </section>
  )
}
