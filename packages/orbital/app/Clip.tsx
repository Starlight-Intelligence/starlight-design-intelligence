import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { SITES } from '../content/orbital'
import { Loop } from '../kit/site/Loop'

const set = (name: string, type: string) => [1200, 2400].map((w) => `/orbital/shots/${name}-${w}.${type} ${w}w`).join(', ')
const SIZES = '(width < 56rem) 100vw, 80vw'

/** A walk through the real page, filmed by the same tests that check it. See e2e/clips.spec.ts. */
export function Clip({ site }: { site: keyof typeof SITES }) {
  const { href, alt } = SITES[site]
  const filmed = existsSync(join(process.cwd(), 'public/orbital/clips', `${site}.webm`))
  const picture = (
    <picture>
      <source type="image/avif" srcSet={set(site, 'avif')} sizes={SIZES} />
      <img src={`/orbital/shots/${site}-1200.webp`} srcSet={set(site, 'webp')} sizes={SIZES} width={2400} height={1500} alt={alt} loading="lazy" decoding="async" />
    </picture>
  )
  return (
    <div className="orb-shot">
      {filmed ? <Loop src={`/orbital/clips/${site}`}>{picture}</Loop> : picture}
      <a className="orb-shot-over" href={href} tabIndex={-1} aria-hidden="true" />
    </div>
  )
}
