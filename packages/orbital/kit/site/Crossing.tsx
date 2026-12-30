import type { ReactNode } from 'react'
import { CrossingFilm } from './CrossingFilm'

/**
 * A headline threaded through a glass ring. The far half of the ring passes behind the words, the
 * near half passes in front of them and tints what it covers. With `film`, the pearl travels round it.
 *
 * Every layer is a sibling of the headline on purpose: wrapping them would give each half its own
 * drawing group, and the glass could no longer blend with the words.
 */
type Props = {
  behind: string
  front: string
  /** Path of a film of the same ring without its ending, for example "/orbital/film/orbit". */
  film?: string
  /** Further down a page the big words are not the page's headline. Then they are only seen. */
  as?: 'h1' | 'p'
  children: ReactNode
}

export function Crossing({ behind, front, film, as: Title = 'h1', children }: Props) {
  return (
    <section className="orb-crossing">
      {/* The ring lives in the stylesheet, so on a first screen the browser is told about it early. */}
      {Title === 'h1' && <link rel="preload" as="image" href="/orbital/art/ring-light-1100.webp" media="(width < 56rem)" fetchPriority="high" />}
      {Title === 'h1' && <link rel="preload" as="image" href="/orbital/art/ring-light.webp" media="(width >= 56rem)" fetchPriority="high" />}
      <div className="orb-crossing-stage">
        <i className="orb-ring" data-side="far" aria-hidden="true" />
        <i className="orb-ring" data-side="far" data-light="" aria-hidden="true" />
        <Title className="orb-display orb-crossing-title" aria-hidden={Title === 'p' || undefined}><span>{behind}</span> <span>{front}</span></Title>
        <i className="orb-ring" data-side="near" data-tint="" aria-hidden="true" />
        <i className="orb-ring" data-side="near" aria-hidden="true" />
        <i className="orb-ring" data-side="near" data-light="" aria-hidden="true" />
        {film && <CrossingFilm src={film} />}
      </div>
      <div className="orb-crossing-foot">{children}</div>
    </section>
  )
}
