'use client'
import Link from 'next/link'
import { useState } from 'react'
import { Cover, type CoverArt } from './cover'

export type OrderedBook = CoverArt & { slug: string; line: string; href: string; status?: string }
export type ReadingPath = { id: string; name: string; why: string; order: string[] }

/** More than one right way in. Each path says who it is for. */
export function ReadingOrder({ books, paths }: { books: OrderedBook[]; paths: ReadingPath[] }) {
  const [id, setId] = useState(paths[0]!.id)
  const path = paths.find((p) => p.id === id) ?? paths[0]!
  return (
    <section className="wg-order" aria-label="Reading order">
      <fieldset className="wg-tabs">
        <legend>Choose a way in</legend>
        {paths.map((p) => (
          <label key={p.id}><input type="radio" name="reading-path" checked={p.id === id} onChange={() => setId(p.id)} /><span>{p.name}</span></label>
        ))}
      </fieldset>
      <p className="wg-order-why" aria-live="polite">{path.why}</p>
      <ol>
        {path.order.map((slug) => books.find((b) => b.slug === slug)).filter((b) => b !== undefined).map((b) => (
          <li key={b.slug}>
            <Link href={b.href}>
              <Cover {...b} />
              <h3>{b.title}</h3>
            </Link>
            <p>{b.line}</p>
            {b.status ? <p className="wg-status">{b.status}</p> : null}
          </li>
        ))}
      </ol>
    </section>
  )
}
