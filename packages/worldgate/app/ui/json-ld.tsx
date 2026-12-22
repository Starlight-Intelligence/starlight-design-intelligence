// The products here are invented, so nothing is offered to search engines. scripts/make.mjs turns this on for a real site.
const LIVE = false

/** Structured data. The `<` is escaped so content can never close the script tag. */
export function JsonLd({ data }: { data: object }) {
  if (!LIVE) return null
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />
}
