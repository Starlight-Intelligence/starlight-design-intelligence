import type { ReactNode } from 'react'

/**
 * A headline threaded through a glass ring. The far half of the ring passes behind the words, the
 * near half passes in front of them and tints what it covers. Two pictures and CSS, no canvas.
 *
 * Every layer is a sibling of the headline on purpose: wrapping them would give each half its own
 * drawing group, and the glass could no longer blend with the words.
 */
export function Crossing({ behind, front, children }: { behind: string; front: string; children: ReactNode }) {
  return (
    <section className="orb-crossing">
      {/* The ring lives in the stylesheet, so the browser is told about it early. */}
      <link rel="preload" as="image" href="/orbital/art/ring-light-1100.webp" media="(width < 56rem)" fetchPriority="high" />
      <link rel="preload" as="image" href="/orbital/art/ring-light.webp" media="(width >= 56rem)" fetchPriority="high" />
      <div className="orb-crossing-stage">
        <i className="orb-ring" data-side="far" aria-hidden="true" />
        <i className="orb-ring" data-side="far" data-light="" aria-hidden="true" />
        <h1 className="orb-display"><span>{behind}</span> <span>{front}</span></h1>
        <i className="orb-ring" data-side="near" data-tint="" aria-hidden="true" />
        <i className="orb-ring" data-side="near" aria-hidden="true" />
        <i className="orb-ring" data-side="near" data-light="" aria-hidden="true" />
      </div>
      <div className="orb-crossing-foot">{children}</div>
    </section>
  )
}
