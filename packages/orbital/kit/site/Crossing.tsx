import type { ReactNode } from 'react'

/**
 * A headline threaded through a glass ring. The far half of the ring passes behind the words, the
 * near half passes in front of them and tints what it covers. Two pictures and CSS, no canvas.
 */
export function Crossing({ behind, front, children }: { behind: string; front: string; children: ReactNode }) {
  return (
    <section className="orb-crossing">
      <div className="orb-crossing-stage">
        <Half side="far" />
        <h1 className="orb-display"><span>{behind}</span> <span>{front}</span></h1>
        <Half side="near" />
      </div>
      <div className="orb-crossing-foot">{children}</div>
    </section>
  )
}

function Half({ side }: { side: 'far' | 'near' }) {
  return <span className="orb-ring" data-side={side} aria-hidden="true">{side === 'near' && <i />}<b /><u /></span>
}
