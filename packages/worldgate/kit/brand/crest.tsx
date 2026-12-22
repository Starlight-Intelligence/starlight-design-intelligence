import type { SVGProps } from 'react'
import { BASES, crestFor, FRAMES, HEARTS, MATERIALS, type CrestSpec, type Material } from './crest-parts'

export type CrestProps = { name: string; spec?: Partial<CrestSpec>; material?: Material; idPrefix?: string } & Omit<SVGProps<SVGSVGElement>, 'name'>

/** A mark for a world, made from its name. Pass `spec` to choose the parts yourself. */
export function Crest({ name, spec, material = 'champagne', idPrefix, ...rest }: CrestProps) {
  const parts = { ...crestFor(name), ...spec }
  const shapes = [...(FRAMES[parts.frame] ?? []), ...HEARTS[parts.heart], ...(BASES[parts.base] ?? [])]
  const m = MATERIALS[material]
  const id = `${idPrefix ?? name.replace(/\W+/g, '-').toLowerCase()}-${material}`
  const line = material === 'line'
  const stops = (list: string[]) => list.map((c, i) => <stop key={c} offset={i / Math.max(list.length - 1, 1)} stopColor={c} />)
  const half = (tone: 'light' | 'dark') => shapes.map((d) => (
    <path key={d} d={d} fill={line ? 'none' : `url(#${id}-${tone})`} stroke={line ? 'currentColor' : m.edge} strokeOpacity={line ? 1 : 0.55} strokeWidth={line ? 2.2 : 0.7} strokeLinejoin="round" />
  ))
  return (
    <svg className="wg-crest" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" role="img" aria-label={`${name} crest`} {...rest}>
      {line ? null : (
        <defs>
          <linearGradient id={`${id}-light`} gradientUnits="userSpaceOnUse" x1="100" y1="10" x2="190" y2="190">{stops(m.light)}</linearGradient>
          <linearGradient id={`${id}-dark`} gradientUnits="userSpaceOnUse" x1="190" y1="10" x2="100" y2="190">{stops(m.dark)}</linearGradient>
        </defs>
      )}
      <g transform="translate(200 0) scale(-1 1)">{half('light')}</g>
      <g>{half('dark')}</g>
    </svg>
  )
}
