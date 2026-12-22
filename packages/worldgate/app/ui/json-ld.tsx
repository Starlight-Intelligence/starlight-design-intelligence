/** Structured data, left out until the site has a real address, so invented products are never offered to search engines. The `<` is escaped so content can never close the script tag. */
export function JsonLd({ data }: { data: object }) {
  if (!process.env.NEXT_PUBLIC_SITE_URL) return null
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />
}
