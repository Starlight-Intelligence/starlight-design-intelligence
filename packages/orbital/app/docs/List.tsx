'use client'

import { usePathname } from 'next/navigation'
import parts from '../../kit/parts.json'

const groups = [...new Set(parts.map((p) => p.group))]

export function List() {
  const at = usePathname()
  const link = (href: string, label: string, plain?: string) => <li key={href}><a href={href} aria-current={`${at}/`.replace(/\/+$/, '/').endsWith(href) ? 'page' : undefined}><span>{label}{plain && <small>{plain}</small>}</span></a></li>
  return (
    <nav className="orb-docs-list" aria-label="Docs">
      <div>
        <h2>Kit</h2>
        <ul>{link('/docs/', 'Start here')}{link('/docs/yours/', 'Make it yours')}</ul>
      </div>
      {groups.map((g) => (
        <div key={g}>
          <h2>{g}</h2>
          <ul>{parts.filter((p) => p.group === g).map((p) => link(`/docs/${p.name}/`, p.title, p.plain))}</ul>
        </div>
      ))}
    </nav>
  )
}
