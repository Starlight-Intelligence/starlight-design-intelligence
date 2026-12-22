import Image from 'next/image'
import Link from 'next/link'
import { steps, world } from '@/content/author'
import { CrestForge } from '@/kit/brand/crest-forge'
import { Sigil } from '@/kit/brand/sigil'
import { sliceWorld } from '@/kit/world/slice'
import { SourcedCodex, WorldSource } from '@/kit/world/source'
import { ProgressControl, ProgressProvider } from '@/kit/world/spoiler'
import { PARTS } from './parts/list'
import { Gates } from './ui/gates'
import { KitShell } from './ui/kit-shell'
import { WaitlistForm } from './waitlist/WaitlistForm'

const doors = [
  { title: 'For the author with a series', art: '/art/gate-castle.webp', w: 722, h: 1088, alt: 'A stone arch opening on a castle above waterfalls', href: '/author', go: 'Visit Odile Brandt’s site', text: 'Readers arrive in the middle of a story. This site finds out how far they have read, then shows them a world that stops exactly there.', has: ['A map and codex that hide spoilers', 'Two reading orders, first pages, three editions', 'Press page with copy-ready bios and advance-reader sign-up'] },
  { title: 'For the studio with a game to announce', art: '/art/gate-forest.webp', w: 732, h: 1019, alt: 'A stone arch opening on a forest with glowing crystals', href: '/game', go: 'Visit Wyrmroot', text: 'Announcement, demo and launch are the same site on three different days. Change one setting and the buttons, the road and the sign-up follow.', has: ['Characters, system requirements and a road to launch', 'A sorting quiz players can share', 'Devlog, studio page and a press kit without an email chain'] },
  { title: 'For the product that acts on its own', art: '/art/gate-city.webp', w: 727, h: 1009, alt: 'A stone arch opening on a city at night', href: '/product', go: 'Visit Wardline', text: 'People have been burned by software that promised too much. Show them a night of work, including the part where it stopped and asked.', has: ['A run log with evidence for every step', 'A mandate the buyer sets, read back in plain words', 'Pricing that shows the sum'] },
]

export default function Home() {
  return (
    <KitShell over>
      <Gates />
      {doors.map((d) => (
        <section className="door" key={d.href}>
          <Image src={d.art} alt={d.alt} width={d.w} height={d.h} sizes="(max-width: 900px) 100vw, 45vw" />
          <div className="stack">
            <h2>{d.title}</h2>
            <p className="lede">{d.text}</p>
            <ul>{d.has.map((h) => <li key={h}>{h}</li>)}</ul>
            <Link className="wg-button" href={d.href}>{d.go}</Link>
          </div>
        </section>
      ))}
      <section className="section band" aria-labelledby="try">
        <div className="wrap">
          <div className="head">
            <h2 id="try">Nobody should learn the ending from your website</h2>
            <p className="lede">Tell the codex how far you have read and it grows with you. Change the setting and watch entries appear, and old ones gain a second meaning.</p>
          </div>
          <ProgressProvider steps={steps} storageKey="wg-home">
            <WorldSource first={sliceWorld(world, 0)} endpoint="/api/world"><div className="stack"><ProgressControl /><div className="wide"><SourcedCodex /></div></div></WorldSource>
          </ProgressProvider>
        </div>
      </section>
      <section className="section" aria-labelledby="crest">
        <div className="wrap">
          <div className="head">
            <h2 id="crest">Your world gets its own mark</h2>
            <p className="lede">Type a name. The maker cuts a crest from it in five materials, and the file is yours to keep.</p>
          </div>
          <CrestForge />
        </div>
      </section>
      <section className="section band" aria-labelledby="parts">
        <div className="wrap">
          <div className="head">
            <h2 id="parts">What is in the box</h2>
            <p className="lede">Fourteen pages across three sites, built from these parts. Each one takes your colours if you already use shadcn.</p>
          </div>
          <ul className="parts-list">{PARTS.map((p) => <li key={p.id}><Sigil name={p.sigil} /><h3><Link href={`/parts#${p.id}`}>{p.name}</Link></h3><p>{p.does}</p></li>)}</ul>
        </div>
      </section>
      <section className="section" id="list" aria-labelledby="list-title">
        <div className="wrap split">
          <div className="stack">
            <h2 id="list-title">It is not for sale yet</h2>
            <p className="lede">We are still finishing it, and the price is open. Join the list and tell us what you would expect to pay. It helps set the number.</p>
            <p>While you wait, the <Link href="/blueprint">launch plans</Link> are free to read, tick off and take with you.</p>
          </div>
          <div className="waiting">
            <WaitlistForm productId="worldgate" productName="Worldgate" placeholder="you@example.com" />
          </div>
        </div>
      </section>
    </KitShell>
  )
}
