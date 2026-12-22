import type { Metadata } from 'next'
import { codex, family, places, routes, steps } from '@/content/author'
import { AgentDemo } from '@/kit/agent/agent-demo'
import { AskTheWorld } from '@/kit/world/ask'
import { Codex } from '@/kit/world/codex'
import { Lineage } from '@/kit/world/lineage'
import { WorldMap } from '@/kit/world/map'
import { ProgressControl, ProgressProvider } from '@/kit/world/spoiler'

export const metadata: Metadata = { title: 'The world of Hallow', description: 'A map, a codex and a family tree that stop where you stopped reading.' }

export default function World() {
  return (
    <ProgressProvider steps={steps}>
      <div className="wrap" style={{ paddingBlock: 'clamp(2rem, 5vw, 4rem)' }}>
        <div className="head"><h1>Hallow, as far as you know it</h1><p className="lede">Say where you are in the books. The map, the codex, the family tree and the answers below all stop there.</p></div>
        <div className="stack"><ProgressControl /><div className="wide"><WorldMap title="Hallow" places={places} routes={routes} /></div></div>
      </div>
      <section className="section band"><div className="wrap"><div className="head"><h2>The codex</h2><p>{codex.length} entries when you have finished everything. Fewer today.</p></div><Codex entries={codex} /></div></section>
      <section className="section">
        <div className="wrap split">
          <div className="stack"><h2>Ask Hallow</h2><p>It answers from the codex and nowhere else.</p><div className="wide"><AskTheWorld endpoint="/api/ask" suggestions={['Who is Master Teague?', 'What is the Stair?', 'What happened at the lifting?']} /></div></div>
          <div className="stack"><h2>Bring your own assistant</h2><p>This page can be used by a reader’s AI as well as by a reader.</p>
            <div className="wide"><AgentDemo request="I finished the first book. What is new on the map?" moves={[
              { say: 'Sets your progress to The Falling Country.', step: { ref: 'How far have you read?', action: 'setValue', args: ['1'] } },
              { say: 'Opens Saltless, which has just appeared on the map.', step: { ref: 'Saltless', action: 'press' } },
            ]} /></div>
          </div>
        </div>
      </section>
      <section className="section band"><div className="wrap split" data-align="center"><div className="stack"><h2>Who was her mother?</h2><p className="lede">Some parents are missing. The tree draws a dotted line where a later book answers the question.</p></div><Lineage title="The Orrin line, with its gaps" people={family} /></div></section>
    </ProgressProvider>
  )
}
