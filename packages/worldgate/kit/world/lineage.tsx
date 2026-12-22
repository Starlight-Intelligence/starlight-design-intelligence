'use client'
import { useProgress } from './spoiler'

export type Person = { id: string; name: string; note: string; row: number; col: number; parents?: string[]; after?: number; parentsAfter?: number }

/** A family tree that keeps its secrets. Hidden links are drawn as unknown until the reader gets there. */
export function Lineage({ people, title }: { people: Person[]; title: string }) {
  const { level } = useProgress()
  const cw = 200
  const rh = 128
  const columns = Math.max(...people.map((p) => p.col)) + 1
  const rows = Math.max(...people.map((p) => p.row)) + 1
  const known = people.filter((p) => (p.after ?? 0) <= level)
  const at = (p: Person) => ({ x: p.col * cw + cw / 2, y: p.row * rh + 40 })
  return (
    <figure className="wg-lineage">
      <figcaption>{title}</figcaption>
      <div className="wg-lineage-scroll" tabIndex={0} role="group" aria-label={title}>
        <svg viewBox={`0 0 ${columns * cw} ${rows * rh}`} style={{ minWidth: columns * 140, maxWidth: columns * cw }} role="list">
          {known.flatMap((p) => {
            if (!p.parents || (p.parentsAfter ?? 0) > level) return []
            const b = at(p)
            return p.parents.map((id) => known.find((k) => k.id === id)).filter((q) => q !== undefined).map((q) => {
              const a = at(q)
              return <path key={`${q.id}-${p.id}`} className="wg-line" d={`M${a.x} ${a.y + 34}V${b.y - 52}H${b.x}V${b.y - 32}`} />
            })
          })}
          {known.map((p) => {
            const { x, y } = at(p)
            const unknown = (p.parentsAfter ?? 0) > level
            return (
              <g key={p.id} role="listitem" transform={`translate(${x} ${y})`}>
                {unknown ? <path className="wg-line" strokeDasharray="3 6" d="M0-52V-32" /> : null}
                <path className="wg-plate" d="M-86-32H86L94 0 86 34H-86L-94 0Z" />
                <text y={-4} textAnchor="middle" className="wg-name">{p.name}</text>
                <text y={18} textAnchor="middle" className="wg-role">{unknown ? 'Parents unknown' : p.note}</text>
              </g>
            )
          })}
        </svg>
      </div>
    </figure>
  )
}
