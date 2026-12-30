import type { ReactNode } from 'react'
import type { Place } from './Masthead'

export function Footer({ name, groups, children }: { name: string; groups: { title: string; places: Place[] }[]; children?: ReactNode }) {
  return (
    <footer className="orb-footer orb-frame">
      <div data-at="before">
        <p className="orb-title">{name}</p>
        <div className="orb-note">{children}</div>
      </div>
      <nav data-at="after" aria-label="Footer">
        {groups.map((g) => (
          <div key={g.title}>
            <h2>{g.title}</h2>
            <ul>{g.places.map((p) => <li key={p.href}><a href={p.href}>{p.label}</a></li>)}</ul>
          </div>
        ))}
      </nav>
    </footer>
  )
}
