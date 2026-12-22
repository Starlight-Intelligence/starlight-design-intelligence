import type { Metadata } from 'next'
import { devlog } from '@/content/game'

export const metadata: Metadata = { title: 'Devlog' }

export default function Devlog() {
  return (
    <div className="wrap section" style={{ paddingTop: '8rem' }}>
      <div className="head"><h1>Notes from the wood</h1><p className="lede">Once a month, about something we decided.</p></div>
      {devlog.map((p) => (
        <article className="post" key={p.slug} id={p.slug}><div className="wg-note"><p>{p.date}</p><p>{p.by}</p></div><div><h2>{p.title}</h2>{p.body.map((t) => <p key={t}>{t}</p>)}</div></article>
      ))}
    </div>
  )
}
