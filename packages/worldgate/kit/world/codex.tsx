'use client'
import { useMemo, useState } from 'react'
import { Sigil, type SigilName } from '../brand/sigil'
import { Spoiler, useProgress } from './spoiler'

export type CodexEntry = {
  id: string
  name: string
  kind: string
  sigil: SigilName
  /** The whole entry stays out of the list until this step. */
  after?: number
  /** Text in the order a reader learns it. `after: 0` is safe for everyone. */
  layers: { after: number; text: string }[]
  see?: string[]
}

/** An encyclopedia that grows as the reader does. */
export function Codex({ entries }: { entries: CodexEntry[] }) {
  const { level } = useProgress()
  const [query, setQuery] = useState('')
  const [kind, setKind] = useState('All')
  const known = useMemo(() => entries.filter((e) => (e.after ?? 0) <= level), [entries, level])
  const [picked, setPicked] = useState(entries[0]?.id)
  const kinds = ['All', ...new Set(known.map((e) => e.kind))]
  const list = known.filter((e) => (kind === 'All' || e.kind === kind) && `${e.name} ${e.kind}`.toLowerCase().includes(query.trim().toLowerCase()))
  const entry = known.find((e) => e.id === picked) ?? known[0]
  return (
    <section className="wg-codex" aria-label="Codex">
      <div className="wg-codex-find">
        <label className="wg-field"><span>Find a name</span><input type="search" value={query} onChange={(e) => setQuery(e.target.value)} /></label>
        <label className="wg-field"><span>Show</span>
          <select value={kinds.includes(kind) ? kind : 'All'} onChange={(e) => setKind(e.target.value)}>{kinds.map((k) => <option key={k}>{k}</option>)}</select>
        </label>
        {list.length ? (
          <ul>
            {list.map((e) => (
              <li key={e.id}>
                <button type="button" aria-current={e.id === entry?.id ? 'true' : undefined} onClick={() => setPicked(e.id)}>
                  <Sigil name={e.sigil} /><span>{e.name}</span><small>{e.kind}</small>
                </button>
              </li>
            ))}
          </ul>
        ) : <p className="wg-note">Nothing by that name yet. It may appear later in the story.</p>}
      </div>
      {entry ? (
        <article className="wg-codex-entry" key={entry.id}>
          <Sigil name={entry.sigil} />
          <h3>{entry.name}</h3>
          {entry.layers.map((l) => (l.after === 0 ? <p key={l.text}>{l.text}</p> : <Spoiler key={l.text} after={l.after}><p>{l.text}</p></Spoiler>))}
          {entry.see?.length ? (
            <p className="wg-see">See also {entry.see.map((id) => known.find((e) => e.id === id)).filter((e) => e !== undefined).map((e, i) => (
              <span key={e.id}>{i ? ', ' : ''}<button type="button" className="wg-link" onClick={() => setPicked(e.id)}>{e.name}</button></span>
            ))}</p>
          ) : null}
        </article>
      ) : null}
    </section>
  )
}
