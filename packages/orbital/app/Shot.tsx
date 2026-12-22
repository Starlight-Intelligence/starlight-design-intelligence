import { SITES } from '../content/orbital'

const set = (name: string, sizes: number[], type: string) => sizes.map((w) => `/orbital/shots/${name}-${w}.${type} ${w}w`).join(', ')

/** A real photograph of the page it links to, taken by the same tests that check it. See e2e/gallery.spec.ts. */
export function Shot({ site, phone }: { site: keyof typeof SITES; phone?: boolean }) {
  const { href, alt } = SITES[site]
  const name = phone ? `${site}-phone` : site
  const widths = phone ? [480, 960] : [1200, 2400]
  const sizes = phone ? '(width < 56rem) 64vw, 17rem' : '(width < 56rem) 100vw, 80vw'
  return (
    <a className="orb-shot" href={href} tabIndex={-1}>
      <picture>
        <source type="image/avif" srcSet={set(name, widths, 'avif')} sizes={sizes} />
        <img src={`/orbital/shots/${name}-${widths[0]}.webp`} srcSet={set(name, widths, 'webp')} sizes={sizes} width={phone ? 960 : 2400} height={phone ? 1955 : 1500} alt={alt} loading="lazy" decoding="async" />
      </picture>
    </a>
  )
}
