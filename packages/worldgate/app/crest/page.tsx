import type { Metadata } from 'next'
import { CrestForge } from '@/kit/brand/crest-forge'
import { Sigil, SIGILS } from '@/kit/brand/sigil'
import { KitShell } from '../ui/kit-shell'

export const metadata: Metadata = { title: 'Crest maker | Worldgate', description: 'Type the name of your world and keep the mark. Free, in SVG and PNG.' }

export default function CrestPage() {
  return (
    <KitShell>
      <div className="wrap section">
        <div className="head"><h1>Make a crest from a name</h1><p className="lede">Free to use for your own world. It runs in your browser, and nothing you type leaves it.</p></div>
        <CrestForge initial="Nine Lanterns" />
        <section className="section" aria-labelledby="signs">
          <div className="head"><h2 id="signs">Twelve small signs to go with it</h2><p>Drawn on one grid for maps, menus and codex entries.</p></div>
          <ul className="parts-list">{SIGILS.map((s) => <li key={s}><Sigil name={s} style={{ width: 52, height: 52, strokeWidth: 1 }} /><h3 style={{ alignSelf: 'center' }}>{s.charAt(0).toUpperCase() + s.slice(1)}</h3></li>)}</ul>
        </section>
      </div>
    </KitShell>
  )
}
