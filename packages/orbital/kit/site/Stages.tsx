'use client'

import { useEffect, useRef, useState } from 'react'
import { Orbit, type OrbitState } from '../identity/Orbit'

export type Stage = { name: string; text: string; state: OrbitState; progress?: number; label: string }

/** One instrument that keeps its place while the stages pass it. On a phone each stage carries its own. */
export function Stages({ stages, centre }: { stages: Stage[]; centre?: string }) {
  const list = useRef<HTMLOListElement>(null)
  const [at, setAt] = useState(0)
  useEffect(() => {
    const items = [...list.current!.children]
    const seen = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) setAt(items.indexOf(e.target))
    }, { rootMargin: '-46% 0px -46% 0px' })
    items.forEach((i) => seen.observe(i))
    return () => seen.disconnect()
  }, [])
  const now = stages[at]!
  return (
    <div className="orb-stages">
      <div className="orb-stages-orbit" aria-hidden="true"><Orbit state={now.state} progress={now.progress} size="100%" label="" centre={centre} /></div>
      <ol ref={list}>
        {stages.map((s, i) => (
          <li key={s.name} data-now={i === at || undefined}>
            <Orbit state={s.state} progress={s.progress} size={88} label={s.label} centre={centre} />
            <h3 className="orb-head">{s.name}</h3>
            <p className="orb-lead">{s.text}</p>
          </li>
        ))}
      </ol>
    </div>
  )
}
