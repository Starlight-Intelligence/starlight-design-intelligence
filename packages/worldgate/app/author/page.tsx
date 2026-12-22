import Image from 'next/image'
import Link from 'next/link'
import { author, books, drafts, paths, steps, world } from '@/content/author'
import { Cover } from '@/kit/book/cover'
import { DraftProgress } from '@/kit/book/draft-progress'
import { ReadingOrder } from '@/kit/book/reading-order'
import { Signup } from '@/kit/form/signup'
import { sliceWorld } from '@/kit/world/slice'
import { SourcedMap, WorldSource } from '@/kit/world/source'
import { ProgressControl, ProgressProvider } from '@/kit/world/spoiler'

export default function AuthorHome() {
  const first = books[0]!
  const next = books.at(-1)!
  return (
    <>
      <section className="vista wrap">
        <div className="stack">
          <h1>They hung the sea in the sky.</h1>
          <p className="lede">The Tidewright Books are about the country underneath, and the people whose job it is to hold the water up.</p>
          <div className="wg-actions"><Link className="wg-button" href={`${first.href}#read`}>Read the first pages</Link><a className="wg-button" data-kind="quiet" href="#books">Where do I start?</a></div>
          <div className="newbook wide">
            <Link href={next.href}><Cover {...next} sizes="140px" /></Link>
            <div><h3>{next.title}</h3><p>{next.number}, out {next.when}. <Link href={next.href} style={{ whiteSpace: 'nowrap' }}>Pre-order it</Link></p></div>
          </div>
        </div>
        <div className="window" data-stone><Image src="/art/gate-castle.webp" alt="A stone arch opening on a white castle above the clouds, with waterfalls below it" fill priority sizes="(max-width: 900px) 100vw, 45vw" /></div>
      </section>
      <section className="section band" id="books"><div className="wrap"><div className="head"><h2>Two good ways in</h2></div><ReadingOrder books={books} paths={paths} /></div></section>
      <section className="section">
        <div className="wrap">
          <div className="head"><h2>A country with no coast</h2><p className="lede">Pick a place. The map leaves out what you have not reached yet. <Link href="/author/world">Open the whole world</Link></p></div>
          <ProgressProvider steps={steps}><WorldSource first={sliceWorld(world, 0)} endpoint="/api/world"><div className="stack"><ProgressControl /><div className="wide"><SourcedMap title="Hallow" /></div></div></WorldSource></ProgressProvider>
        </div>
      </section>
      <section className="section night-band" id="letter">
        <div className="wrap split">
          <Signup title="A story you cannot buy" promise="“The Ferryman’s Arithmetic” is set nine years before book one. It arrives with the first letter, and a letter comes about once a month." action="Send me the story" done="The story is on its way" consent={`I would like letters from ${author.name}. I can stop them at any time.`} />
          <div className="stack"><h2>On the desk</h2><p>Counted by hand, updated on Fridays.</p><div className="wide"><DraftProgress drafts={drafts} /></div></div>
        </div>
      </section>
    </>
  )
}
