import Image from 'next/image'
import type { CSSProperties } from 'react'

export type CoverArt = { title: string; author: string; relic: string; cloth: string; foil?: string; finished?: string }

/** A cloth and foil cover, set in type. Use it while the real jacket is still being painted. */
export function Cover({ title, author, relic, cloth, foil = '#dcc08a', sizes = '320px', priority }: CoverArt & { sizes?: string; priority?: boolean }) {
  return (
    <div className="wg-cover" style={{ '--cloth': cloth, '--foil': foil } as CSSProperties} role="img" aria-label={`Cover of ${title} by ${author}`}>
      <svg viewBox="0 0 200 300" aria-hidden="true" preserveAspectRatio="none">
        <path d="M10 10H190V290H10ZM15 26 26 15H174L185 26V274L174 285H26L15 274ZM10 34 34 10M166 10 190 34M10 266 34 290M166 290 190 266" />
      </svg>
      <span className="wg-cover-title">{title}</span>
      <Image src={relic} alt="" width={500} height={500} sizes={sizes} priority={priority} />
      <span className="wg-cover-author">{author}</span>
    </div>
  )
}
