import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import * as author from '@/content/author'
import * as game from '@/content/game'
import * as product from '@/content/product'
import { CopyBlock } from '@/kit/press/press-kit'
import { DraftProgress } from '@/kit/book/draft-progress'
import { EditionTable } from '@/kit/book/editions'
import { ReadingOrder } from '@/kit/book/reading-order'
import { Sampler } from '@/kit/book/sampler'
import { LaunchActions, LaunchProvider, PhasePreview } from '@/kit/game/phase'
import { FactionQuiz } from '@/kit/game/quiz'
import { SystemRequirements } from '@/kit/game/specs'
import { Mandate } from '@/kit/product/mandate'
import { Pricing } from '@/kit/product/pricing'
import { RunLog } from '@/kit/product/run-log'
import { AskTheWorld } from '@/kit/world/ask'
import { sliceWorld } from '@/kit/world/slice'
import { SourcedCodex, SourcedLineage, SourcedMap, WorldSource } from '@/kit/world/source'
import { ProgressControl, ProgressProvider, Spoiler } from '@/kit/world/spoiler'
import { KitShell } from '../ui/kit-shell'
import { PARTS } from './list'

export const metadata: Metadata = { title: 'Every part, working | Worldgate' }

const sample = author.books[0]!
const stage: Record<string, { world: string; show: ReactNode }> = {
  progress: { world: 'castle', show: <div className="stack"><ProgressControl /><Spoiler after={1}><p>He puts it down in chapter one, and does not pick it up again.</p></Spoiler></div> },
  map: { world: 'castle', show: <SourcedMap title="Hallow" /> },
  codex: { world: 'castle', show: <SourcedCodex /> },
  lineage: { world: 'castle', show: <SourcedLineage title="The Orrin line" /> },
  ask: { world: 'castle', show: <AskTheWorld endpoint="/api/ask" suggestions={['Who is Master Teague?', 'What is the Stair?']} /> },
  order: { world: 'castle', show: <ReadingOrder books={author.books} paths={author.paths} /> },
  sampler: { world: 'castle', show: <Sampler title={sample.title} chapter={sample.sample!.chapter} paragraphs={sample.sample!.paragraphs} /> },
  editions: { world: 'castle', show: <EditionTable caption="Three ways to own it" editions={author.editions} rows={author.editionRows} /> },
  drafts: { world: 'castle', show: <DraftProgress drafts={author.drafts} /> },
  phase: { world: 'forest', show: <LaunchProvider phases={game.phases} current="announced"><div className="stack"><PhasePreview /><LaunchActions /></div></LaunchProvider> },
  quiz: { world: 'forest', show: <FactionQuiz title="Which lantern are you?" questions={game.questions} factions={game.factions} /> },
  specs: { world: 'forest', show: <SystemRequirements specs={game.specs} targets={{ minimum: '1080p at 30 frames', recommended: '1440p at 60 frames' }} /> },
  run: { world: 'city', show: <RunLog title="Tuesday night" summary="Seven steps, one question for a person." steps={product.night} /> },
  mandate: { world: 'city', show: <Mandate agent="Wardline" duties={product.duties} /> },
  pricing: { world: 'city', show: <Pricing unit="services" plans={product.plans} /> },
}

export default function Parts() {
  return (
    <KitShell>
      <ProgressProvider steps={author.steps} storageKey="wg-parts"><WorldSource first={sliceWorld(author.world, 0)} endpoint="/api/world">
        <div className="wrap section">
          <div className="head">
            <h1>Every part, working</h1>
            <p className="lede">These are the real components, each in the world it was made for. Try them, then copy the line that puts one on your page.</p>
          </div>
          {PARTS.map((p) => (
            <section className="part" id={p.id} key={p.id} aria-labelledby={`${p.id}-name`}>
              <div className="stack"><h2 id={`${p.id}-name`}>{p.name}</h2><p className="lede">{p.does}</p></div>
              <div className="part-stage" data-world={stage[p.id]!.world}>{stage[p.id]!.show}</div>
              <div className="part-use">
                <pre tabIndex={0} aria-label={`Code for ${p.name}`}><code>{p.use}</code></pre>
                {p.agent ? <p className="wg-note">{p.agent}</p> : null}
              </div>
            </section>
          ))}
          <CopyBlock count={false} title="Install everything" text="npx shadcn@latest add ./public/r/worldgate.json" />
        </div>
      </WorldSource></ProgressProvider>
    </KitShell>
  )
}
