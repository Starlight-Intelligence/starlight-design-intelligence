'use client'
import { useState } from 'react'

/** The first pages, with the settings readers expect from an e-reader. */
export function Sampler({ title, chapter, paragraphs, next }: { title: string; chapter: string; paragraphs: string[]; next?: { label: string; href: string } }) {
  const [size, setSize] = useState(20)
  const [night, setNight] = useState(false)
  return (
    <section className="wg-sampler" data-night={night ? '' : undefined} aria-label={`Read the start of ${title}`}>
      <div className="wg-sampler-tools">
        <button type="button" onClick={() => setSize((s) => Math.max(16, s - 2))} aria-label="Smaller text" disabled={size <= 16}>A<small>−</small></button>
        <button type="button" onClick={() => setSize((s) => Math.min(28, s + 2))} aria-label="Larger text" disabled={size >= 28}>A<small>+</small></button>
        <button type="button" aria-pressed={night} onClick={() => setNight((n) => !n)}>Night page</button>
      </div>
      <div className="wg-page" style={{ fontSize: size }} tabIndex={0} role="group" aria-label={`${title}, ${chapter}`}>
        <h3>{chapter}</h3>
        {paragraphs.map((p) => <p key={p.slice(0, 40)}>{p}</p>)}
        {next ? <a className="wg-button" href={next.href}>{next.label}</a> : null}
      </div>
    </section>
  )
}
