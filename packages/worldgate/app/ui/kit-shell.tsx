import type { ReactNode } from 'react'
import { Shell } from './shell'

const nav = [
  { label: 'Parts', href: '/parts' },
  { label: 'Crest maker', href: '/crest' },
  { label: 'Launch plans', href: '/blueprint' },
  { label: 'Waiting list', href: '/#list' },
]

export function KitShell({ children, over }: { children: ReactNode; over?: boolean }) {
  return (
    <Shell world="gate" name="Worldgate" home="/" crest={{ heart: 'star', frame: 'gate', base: 'none' }} material="champagne" nav={nav} over={over}
      footer={
        <div className="wrap">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <span className="credit"><img src="/arcanea-emblem.svg" alt="" width={30} height={30} />Made by Arcanea</span>
          <p>The worlds, people and products in the templates are invented. Their art shows the kit at work and is not part of what you would buy.</p>
        </div>
      }>
      {children}
    </Shell>
  )
}
