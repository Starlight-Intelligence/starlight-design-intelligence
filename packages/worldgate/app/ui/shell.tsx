import Link from 'next/link'
import type { ReactNode } from 'react'
import { Crest } from '@/kit/brand/crest'
import type { CrestSpec, Material } from '@/kit/brand/crest-parts'
import { NavLinks } from './nav-links'

type Props = { world: 'gate' | 'castle' | 'forest' | 'city'; name: string; home: string; crest: CrestSpec; material: Material; nav: { label: string; href: string }[]; over?: boolean; children: ReactNode; footer?: ReactNode }

export function Shell({ world, name, home, crest, material, nav, over, children, footer }: Props) {
  const demo = world !== 'gate'
  return (
    <div className="shell" data-world={world}>
      <a className="skip" href="#main">Skip to the page</a>
      {demo ? (
        <div className="demo-note">
          <span>You are inside a Worldgate template. {name} is made up.</span>
          <Link href="/">Back to the three gates</Link>
        </div>
      ) : null}
      <div style={{ position: 'relative' }}>
        <header className="bar" data-over={over ? '' : undefined}>
          <Link className="brand" href={home}><Crest name={name} spec={crest} material={material} role="presentation" aria-label={undefined} />{name}</Link>
          <button type="button" className="menu-button" popoverTarget="site-menu">Menu</button>
          <nav id="site-menu" popover="auto" aria-label={name}><NavLinks items={nav} /></nav>
        </header>
        <main id="main">{children}</main>
      </div>
      <footer className="foot">{footer}</footer>
    </div>
  )
}
