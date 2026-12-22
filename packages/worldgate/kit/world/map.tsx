'use client'
import { Button } from '@ui-sdk/react/button'
import { type CSSProperties, type ReactNode, useState } from 'react'
import { Sigil, type SigilName } from '../brand/sigil'
import { isle } from './isle'
import { useProgress } from './spoiler'

export type Place = {
  id: string
  name: string
  sigil: SigilName
  x: number
  y: number
  rx: number
  ry: number
  seed: number
  note: string
  /** Leave the place off the map until this step. */
  after?: number
}
export type Route = { from: string; to: string; name: string; after?: number }

const W = 1000
const H = 620

/** A drawn chart. Islands come from numbers, so you can lay out a world without an illustrator. */
export function WorldMap({ places, routes, title, detail, missing = 0 }: { places: Place[]; routes: Route[]; title: string; /** Places the server kept back. */ missing?: number; detail?: (place: Place) => ReactNode }) {
  const { level, steps } = useProgress()
  const known = places.filter((p) => (p.after ?? 0) <= level)
  const [picked, setPicked] = useState<string | null>(null)
  const place = known.find((p) => p.id === picked)
  const zoom = place ? 1.7 : 1
  const stage = {
    '--z': zoom,
    transform: place
      ? `translate(${Math.min(0, Math.max((1 - zoom) * 100, 50 - (place.x / W) * 100 * zoom))}%, ${Math.min(0, Math.max((1 - zoom) * 100, 50 - (place.y / H) * 100 * zoom))}%) scale(${zoom})`
      : 'none',
  } as CSSProperties
  const hiddenCount = places.length - known.length + missing

  return (
    <section className="wg-map" aria-label={title}>
      <div className="wg-map-window">
        <div className="wg-map-stage" style={stage}>
          <svg viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
            <g className="wg-map-air">
              {Array.from({ length: 22 }, (_, i) => {
                const y = 24 + i * 28
                const x = (i * 197) % 420
                return <path key={i} d={`M${x} ${y}q24-9 48 0t48 0 48 0M${x + 430} ${y + 12}q24-9 48 0t48 0`} />
              })}
            </g>
            {routes.map((r) => {
              const a = known.find((p) => p.id === r.from)
              const b = known.find((p) => p.id === r.to)
              if (!a || !b || (r.after ?? 0) > level) return null
              const mx = (a.x + b.x) / 2
              const my = (a.y + b.y) / 2 - Math.abs(a.x - b.x) * 0.16
              return <path key={r.name} className="wg-map-route" d={`M${a.x} ${a.y}Q${mx} ${my} ${b.x} ${b.y}`} />
            })}
            {known.map((p) => (
              <g key={p.id} className="wg-isle" data-picked={p.id === picked ? '' : undefined}>
                {[-0.42, -0.1, 0.24, 0.52].map((k, i) => (
                  <path key={k} className="wg-fall" d={`M${p.x + p.rx * k} ${p.y + p.ry * 0.7}v${p.ry * (0.7 + ((p.seed + i * 3) % 5) / 6)}`} />
                ))}
                <path className="wg-coast" d={isle(p.seed, p.x, p.y, p.rx, p.ry)} />
                {[0.82, 0.62, 0.4].map((s) => <path key={s} className="wg-contour" d={isle(p.seed, p.x, p.y, p.rx, p.ry, s)} />)}
              </g>
            ))}
          </svg>
          {known.map((p) => (
            <Button key={p.id} className="wg-pin" aria-pressed={p.id === picked} aria-label={p.name} style={{ left: `${(p.x / W) * 100}%`, top: `${(p.y / H) * 100}%` }}
              onClick={() => setPicked((now) => (now === p.id ? null : p.id))}>
              <Sigil name={p.sigil} />
              <span>{p.name}</span>
            </Button>
          ))}
        </div>
      </div>
      <div className="wg-map-note" aria-live="polite">
        {place ? (
          <>
            <h3>{place.name}</h3>
            <p>{place.note}</p>
            {detail?.(place)}
            <button type="button" className="wg-link" onClick={() => setPicked(null)}>Back to the whole map</button>
          </>
        ) : (
          <>
            <h3>{title}</h3>
            <p>Pick a place to read about it.</p>
            {hiddenCount > 0 && <p>{hiddenCount === 1 ? 'One place is' : `${hiddenCount} places are`} missing, because you are at “{steps[level]}”.</p>}
          </>
        )}
      </div>
    </section>
  )
}
