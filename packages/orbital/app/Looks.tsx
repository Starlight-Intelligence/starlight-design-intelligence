'use client'

import { useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { VOICES } from '../content/orbital'
import { Picture } from '../kit/site/Picture'

const ART = {
  meridian: (
    <picture className="orb-picture orb-look-art">
      <img src="/orbital/art/ring-light-1100.webp" srcSet="/orbital/art/ring-light-1100.webp 1100w, /orbital/art/ring-light.webp 1920w" sizes="100vw" width={1920} height={1200} alt="" loading="lazy" decoding="async" />
    </picture>
  ),
  porcelain: <Picture src="/orbital/art/eclipse" tall="/orbital/art/eclipse-tall" alt="" className="orb-look-art" />,
  'first-light': <Picture src="/orbital/art/lens" tall="/orbital/art/lens-tall" wide={[2000, 1334]} alt="" className="orb-look-art" />,
}
const LEAST = 14 // the narrowest a look may get, in percent of the stage

/** One stage, three looks, and two edges of light between them. Take an edge and move it. */
export function Looks() {
  const [edges, set] = useState<[number, number]>([36, 69])
  const held = useRef<{ which: 0 | 1; off: number } | null>(null)
  const move = (which: 0 | 1, to: number) => set(([a, b]) => which === 0 ? [Math.min(Math.max(to, LEAST), b - LEAST), b] : [a, Math.max(Math.min(to, 100 - LEAST), a + LEAST)])
  // The edges lean, so where one is depends on how high the hand is.
  const at = (event: PointerEvent<HTMLElement>) => {
    const { left, top, width, height } = event.currentTarget.getBoundingClientRect()
    return (event.clientX - left - 0.2174 * (height - 2 * (event.clientY - top))) / width * 100
  }
  const down = (event: PointerEvent<HTMLElement>) => {
    if (event.button) return
    const x = at(event)
    const which = Math.abs(x - edges[0]) < Math.abs(x - edges[1]) ? 0 : 1
    const off = edges[which] - x
    // A finger may be on its way down the page, so it moves an edge only by as much as it moves itself.
    held.current = { which, off: event.pointerType === 'touch' || Math.abs(off) < 4 ? off : 0 }
    event.currentTarget.setPointerCapture(event.pointerId)
    move(which, x + held.current.off)
  }
  const drag = (event: PointerEvent<HTMLElement>) => { if (held.current) move(held.current.which, at(event) + held.current.off) }
  return (
    <section id="looks" className="orb-looks">
      <div className="orb-section orb-frame orb-looks-head">
        <h2 className="orb-head" data-at="before">One kit, three looks</h2>
        <p className="orb-lead" data-at="after">Every part works in all three.<span> Take an edge of light and move it.</span></p>
      </div>
      <div className="orb-looks-stage" style={{ '--a': edges[0], '--b': edges[1] } as CSSProperties} onDragStart={(event) => event.preventDefault()} onPointerDown={down} onPointerMove={drag} onPointerUp={() => { held.current = null }} onPointerCancel={() => { held.current = null }}>
        {VOICES.map((v) => (
          <div key={v.id} className="orb-look" data-expression={v.id}>
            {ART[v.id]}
            <div className="orb-look-words">
              <h3 className="orb-display">{v.name}</h3>
              <p>{v.use}</p>
            </div>
          </div>
        ))}
        {([['Midnight', 'Porcelain'], ['Porcelain', 'First light']] as const).map(([one, other], i) => (
          <div key={one} className="orb-look-edge" data-edge={i}>
            <input type="range" min={LEAST} max={100 - LEAST} value={Math.round(edges[i]!)} aria-label={`Edge between ${one} and ${other}`} aria-valuetext={`${Math.round(edges[i]!)} percent from the left`} onChange={(event) => move(i as 0 | 1, Number(event.currentTarget.value))} />
            <i aria-hidden="true" />
          </div>
        ))}
      </div>
    </section>
  )
}
