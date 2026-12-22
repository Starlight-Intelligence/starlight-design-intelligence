import type { SVGProps } from 'react'

/** Line icons drawn for story worlds. 24 grid, 1.4 stroke, take the text colour. */
const PATHS = {
  gate: 'M5 21V11a7 7 0 0 1 14 0v10M8.5 21V11a3.5 3.5 0 0 1 7 0v10M3 21h18M12 1.5l1.2 2.5L12 6l-1.2-2L12 1.5ZM12 11.5l1.3 2.5-1.3 2.5-1.3-2.5 1.3-2.5Z',
  compass: 'M12 1.5l2 8.5 8.5 2-8.5 2-2 8.5-2-8.5-8.5-2 8.5-2 2-8.5ZM5.5 5.5l3 3M18.5 5.5l-3 3M5.5 18.5l3-3M18.5 18.5l-3-3M12 10.5l1.5 1.5-1.5 1.5-1.5-1.5 1.5-1.5Z',
  eye: 'M1.5 12C5 7 8.5 5 12 5s7 2 10.5 7c-3.5 5-7 7-10.5 7s-7-2-10.5-7ZM12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7ZM12 10.5l1 1.5-1 1.5-1-1.5 1-1.5Z',
  moon: 'M15.5 2.5a10 10 0 1 0 5 13.5A8 8 0 0 1 15.5 2.5ZM19 4.5l.8 1.7 1.7.8-1.7.8-.8 1.7-.8-1.7-1.7-.8 1.7-.8.8-1.7Z',
  glass: 'M5 2h14l-1 4.5L13 12l5 5.5 1 4.5H5l1-4.5L11 12 6 6.5 5 2ZM8 5.5h8M12 14v3M8.5 20h7',
  key: 'M12 2l4 3v4l-4 3-4-3V5l4-3ZM12 5l1.2 2L12 9l-1.2-2L12 5ZM12 12v10M12 15.5h3.5v2H12M12 20h2.5',
  crown: 'M3 7l4.5 4L12 3l4.5 8L21 7l-2 10H5L3 7ZM5 20.5h14M12 10.5l1.2 2-1.2 2-1.2-2 1.2-2Z',
  book: 'M12 6.5C10 4.5 6.5 4 2.5 4.5v14C6.5 18 10 18.5 12 20.5c2-2 5.5-2.5 9.5-2v-14C17.5 4 14 4.5 12 6.5ZM12 6.5v14M5.5 8.5c1.5 0 2.7.2 3.8.7M18.5 8.5c-1.5 0-2.7.2-3.8.7M5.5 12c1.5 0 2.7.2 3.8.7M18.5 12c-1.5 0-2.7.2-3.8.7',
  tree: 'M12 22v-9M12 17l-4-3M12 15l4-3M12 2c3 0 4.5 2 4.5 3.8C19 6 20.5 7.8 20.5 10c0 2.5-2 4-4.5 4H8c-2.5 0-4.5-1.5-4.5-4 0-2.2 1.5-4 4-4.2C7.5 4 9 2 12 2ZM8 22h8',
  wave: 'M2 9c2.5 0 2.5-2.5 5-2.5S9.5 9 12 9s2.5-2.5 5-2.5S19.5 9 22 9M2 14c2.5 0 2.5-2.5 5-2.5S9.5 14 12 14s2.5-2.5 5-2.5 2.5 2.5 5 2.5M2 19c2.5 0 2.5-2.5 5-2.5S9.5 19 12 19s2.5-2.5 5-2.5 2.5 2.5 5 2.5',
  shield: 'M12 2l8 2.5v7C20 16.5 16.5 20 12 22c-4.5-2-8-5.5-8-10.5v-7L12 2ZM12 7l2.5 4.5L12 16l-2.5-4.5L12 7Z',
  lamp: 'M9 2h6M12 2v2.5M7.5 8L9 4.5h6L16.5 8v9l-1.5 3H9l-1.5-3V8ZM7.5 8h9M7.5 17h9M12 10.5c1.5 1.5 1.5 3 0 4-1.5-1-1.5-2.5 0-4ZM10 22.5h4',
} as const

export type SigilName = keyof typeof PATHS
export const SIGILS = Object.keys(PATHS) as SigilName[]

export function Sigil({ name, title, ...rest }: { name: SigilName; title?: string } & Omit<SVGProps<SVGSVGElement>, 'name'>) {
  return (
    <svg className="wg-sigil" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinejoin="round" strokeLinecap="round"
      role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : true} {...rest}>
      <path d={PATHS[name]} />
    </svg>
  )
}
