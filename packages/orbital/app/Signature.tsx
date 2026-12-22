/**
 * Starlight's own signature, for Starlight's own pages. It is kept out of the kit on purpose, so
 * nobody ships another company's site under it. Below 24 pixels use /orbital/brand/micro.svg.
 */
export function Signature({ size = 38 }: { size?: number }) {
  const front = 'M130 43 C130 57 93 86 55 101 C27 112 9 108 12 95'
  return (
    <svg width={size * 1.11} height={size} viewBox="0 0 142 128" fill="none" stroke="currentColor" strokeLinecap="round" aria-hidden="true">
      <path d="M12 95 C18 79 58 52 95 39 C117 31 130 33 130 43 C130 57 93 86 55 101 C27 112 9 108 12 95" strokeWidth="4" />
      <path fill="currentColor" stroke="none" d="M64 8 C69 38 75 55 112 62 C75 68 70 84 64 114 C58 84 53 68 16 62 C53 55 59 38 64 8 Z" />
      <path d={front} style={{ stroke: 'var(--ground)' }} strokeWidth="9" />
      <path d={front} strokeWidth="4" />
      <circle cx="101" cy="30" r="8" stroke="none" style={{ fill: 'var(--pearl)' }} />
    </svg>
  )
}
