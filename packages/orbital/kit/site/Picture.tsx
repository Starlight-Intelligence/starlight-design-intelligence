type Props = {
  /** File name without its size, for example "/orbital/art/eclipse". */
  src: string
  /** A second picture composed for phones, not a crop of the wide one. */
  tall?: string
  alt: string
  wide?: [number, number]
  /** Set on the first picture of a page only. */
  first?: boolean
  className?: string
}

const set = (src: string, sizes: number[], type: string) => sizes.map((w) => `${src}-${w}.${type} ${w}w`).join(', ')

export function Picture({ src, tall, alt, wide = [2000, 1250], first, className }: Props) {
  return (
    <picture className={['orb-picture', className].filter(Boolean).join(' ')}>
      {tall && <source media="(width < 56rem)" type="image/avif" srcSet={set(tall, [640, 1000], 'avif')} sizes="100vw" />}
      {tall && <source media="(width < 56rem)" type="image/webp" srcSet={set(tall, [640, 1000], 'webp')} sizes="100vw" />}
      <source type="image/avif" srcSet={set(src, [1200, 2000], 'avif')} sizes="100vw" />
      <img src={`${src}-1200.webp`} srcSet={set(src, [1200, 2000], 'webp')} sizes="100vw" width={wide[0]} height={wide[1]} alt={alt} decoding="async" {...(first ? { fetchPriority: 'high' as const } : { loading: 'lazy' as const })} />
    </picture>
  )
}
