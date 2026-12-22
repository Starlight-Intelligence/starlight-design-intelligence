'use client'
import Image from 'next/image'
import { useState } from 'react'
import { Sigil, type SigilName } from '../brand/sigil'

export type Hero = { id: string; name: string; role: string; art: string; story: string; feel: string; skills: { name: string; sigil: SigilName; does: string }[] }

export function Roster({ heroes, title }: { heroes: Hero[]; title: string }) {
  const [id, setId] = useState(heroes[0]!.id)
  const hero = heroes.find((h) => h.id === id) ?? heroes[0]!
  return (
    <section className="wg-roster" aria-label={title}>
      <div className="wg-roster-stage">
        {heroes.map((h) => <Image key={h.id} src={h.art} alt={h.id === id ? `${h.name}, ${h.role.toLowerCase()}` : ''} fill sizes="(max-width: 800px) 100vw, 45vw" data-on={h.id === id ? '' : undefined} aria-hidden={h.id === id ? undefined : true} />)}
      </div>
      <div className="wg-roster-text">
        <fieldset className="wg-roster-pick">
          <legend>{title}</legend>
          {heroes.map((h) => (
            <label key={h.id}><input type="radio" name="hero" checked={h.id === id} onChange={() => setId(h.id)} /><Image src={h.art} alt="" width={96} height={96} /><span>{h.name}</span></label>
          ))}
        </fieldset>
        <div aria-live="polite">
          <h3>{hero.name}</h3>
          <p className="wg-roster-role">{hero.role}</p>
          <p>{hero.story}</p>
          <ul>{hero.skills.map((s) => <li key={s.name}><Sigil name={s.sigil} /><div><strong>{s.name}</strong><p>{s.does}</p></div></li>)}</ul>
          <p className="wg-note">Plays like: {hero.feel}</p>
        </div>
      </div>
    </section>
  )
}
