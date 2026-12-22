import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { JsonLd } from '@/app/ui/json-ld'
import { author, books, editionRows, editions } from '@/content/author'
import { Cover } from '@/kit/book/cover'
import { EditionTable } from '@/kit/book/editions'
import { Sampler } from '@/kit/book/sampler'

type Props = { params: Promise<{ slug: string }> }
export const dynamicParams = false
export const generateStaticParams = () => books.map((b) => ({ slug: b.slug }))

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const book = books.find((b) => b.slug === slug)
  return book ? { title: book.title, description: book.hook } : {}
}

export default async function BookPage({ params }: Props) {
  const { slug } = await params
  const i = books.findIndex((b) => b.slug === slug)
  const book = books[i]
  if (!book) notFound()
  const after = books[i + 1]
  return (
    <>
      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'Book', name: book.title, author: { '@type': 'Person', name: author.name }, numberOfPages: book.pages, isPartOf: { '@type': 'BookSeries', name: author.series }, position: i + 1, description: book.hook }} />
      <section className="wrap section bookhead">
        <Cover {...book} sizes="(max-width: 900px) 240px, 350px" priority />
        <div className="stack">
          <h1>{book.title}</h1>
          <p className="lede">{book.number} of {author.series}. {book.pages} pages, {book.when}.</p>
          <h2 style={{ fontSize: 'clamp(1.5rem, 1.2rem + 1.2vw, 2.1rem)' }}>{book.hook}</h2>
          {book.blurb.map((p) => <p key={p}>{p}</p>)}
          <ul className="shops" id="stores">{book.stores.map((s, n) => <li key={s.name}><a className="wg-button" data-kind={n ? 'quiet' : undefined} href={s.href}>{s.name}</a></li>)}</ul>
          <p className="wg-note">Shop buttons stay on this page in the demo.</p>
        </div>
      </section>
      {book.sample ? (
        <section className="section band" id="read"><div className="wrap"><div className="head"><h2>Read the beginning</h2></div><Sampler title={book.title} chapter={book.sample.chapter} paragraphs={book.sample.paragraphs} next={{ label: 'Find a copy', href: '#stores' }} /></div></section>
      ) : null}
      {slug === 'the-last-dry-season' ? <section className="section band"><div className="wrap"><EditionTable caption="Three ways to own the ending" editions={editions} rows={editionRows} /></div></section> : null}
      <section className="section"><div className="wrap stack"><h2>{after ? 'What comes after' : 'Before you go'}</h2>
        {after ? <p>{after.number} is <Link href={after.href}>{after.title}</Link>. {after.line}</p> : <p>The map and codex know how far you have read. <Link href="/author/world">Walk around Hallow</Link> before the water comes back.</p>}
      </div></section>
    </>
  )
}
