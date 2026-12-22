'use client'

import { Dialog, DialogBackdrop, DialogClose, DialogContent, DialogTitle, DialogTrigger } from '@ui-sdk/react/dialog'
import { Tabs, TabsList, TabsPanel, TabsTab } from '@ui-sdk/react/tabs'
import { useEffect, useRef, useState, type RefObject } from 'react'
import { NAME } from '../../content/caldane'
import { FILES, LIMITED, LISBON, LIVE, PAST } from '../../content/desk'
import { LEASE, PARTIES } from '../../content/lease'
import { Approval, Receipt } from '../../kit/ax/Approval'
import { Ask } from '../../kit/ax/Ask'
import { openRequest, type Runtime } from '../../kit/ax/contracts'
import { Findings } from '../../kit/ax/Findings'
import { Halted } from '../../kit/ax/Halted'
import { Letter, Notes } from '../../kit/ax/Letter'
import { RunHead, Spend } from '../../kit/ax/RunHead'
import { RunList, type Listed } from '../../kit/ax/RunList'
import { scripted, still } from '../../kit/ax/scripted'
import { Crew, Steps } from '../../kit/ax/Steps'
import { useRun, useRuntime } from '../../kit/ax/use-run'
import { Orbit } from '../../kit/identity/Orbit'
import { Button, ButtonLink } from '../../kit/ui/Button'

/** Opens at the moment that matters: the work is done, checked, and waiting for a person. */
const READY = LEASE.beats.length

export function Workspace() {
  const live = useRuntime(() => scripted(LEASE, { ahead: READY }))
  const [past] = useState(() => PAST.map((p) => ({ ...p, runtime: still(p.events, p.parties, p.limit) })))
  const lisbon = useRuntime(() => scripted(LISBON, { ahead: 2 }))
  const [at, setAt] = useState<string>(LIVE.id)
  const [sheet, setSheet] = useState(false)
  const open = (id: string) => { setAt(id); setSheet(false) }
  const run = useRun(live)
  const runs: Listed[] = [{ ...LIVE, title: run.question || LIVE.title, run }, { ...LIMITED, run: useRun(lisbon) }, ...past.map((p) => ({ id: p.id, title: p.title, when: p.when, progress: p.progress, run: p.runtime.get() }))]
  const list = <RunList runs={runs} current={at} onOpen={open} />

  return (
    <div className="orb-space">
      <aside className="orb-space-rail" aria-label="Questions">
        <a className="orb-masthead-name" href="/company/"><Orbit size={34} label="" /><span>{NAME}</span></a>
        <Button tone="line" size="small" onClick={() => open('new')}>New question</Button>
        {list}
        <p className="orb-note">A sample. No model is called, and nothing leaves this page.</p>
      </aside>
      <div className="orb-space-bar">
        <a className="orb-masthead-name" href="/company/"><Orbit size={34} label="" /><span>{NAME}</span></a>
        <Dialog open={sheet} onOpenChange={(next: boolean) => setSheet(next)}>
          <DialogTrigger className="orb-button" data-tone="line" data-size="small">Questions</DialogTrigger>
          <DialogBackdrop className="orb-backdrop" />
          <DialogContent className="orb-sheet orb-glass">
            <div className="orb-sheet-top">
              <DialogTitle className="orb-title">Questions</DialogTitle>
              <DialogClose className="orb-button" data-tone="quiet" data-size="small">Close</DialogClose>
            </div>
            <Button tone="line" size="small" onClick={() => open('new')}>New question</Button>
            {list}
          </DialogContent>
        </Dialog>
      </div>
      <main id="main" className="orb-space-main">
        {at === 'new'
          ? (
            <div className="orb-space-ask">
              <h1 className="orb-head">What do you want to know?</h1>
              <Ask question={LEASE.question} files={FILES} parties={PARTIES} limit={6} currency="EUR" note="This sample always plays the lease case, whatever you write here." onStart={(ask) => { live.setLimit(ask.limit); live.begin(ask.question); open(LIVE.id) }} />
            </div>
          )
          : at === LIVE.id
            ? <Question key="live" runtime={live} />
            : <Question key={at} runtime={at === LIMITED.id ? lisbon : past.find((p) => p.id === at)!.runtime} />}
      </main>
    </div>
  )
}

/** Whether something is on screen. True until the browser has looked, so nothing flashes on arrival. */
function useSeen(ref: RefObject<HTMLElement | null>, on: boolean, margin: string) {
  const [seen, see] = useState(true)
  useEffect(() => {
    if (!on || !ref.current) return
    const watch = new IntersectionObserver(([entry]) => see(!!entry?.isIntersecting), { rootMargin: margin })
    watch.observe(ref.current)
    return () => watch.disconnect()
  }, [ref, on, margin])
  return seen
}

function Question({ runtime }: { runtime: Runtime }) {
  const run = useRun(runtime)
  const request = openRequest(run)
  const letter = !!run.draft
  const due = !!request || !!run.halt
  const paper = useRef<HTMLElement>(null)
  const card = useRef<HTMLDivElement>(null)
  const reading = useSeen(paper, due, '0px 0px -40% 0px')
  const deciding = useSeen(card, due, '0px 0px -72px 0px')
  const way = !due || deciding ? null : run.halt ? { to: '#decision', say: 'See why it stopped' } : reading ? { to: '#yes', say: 'Go to the decision' } : { to: '#decision', say: 'Read the letter and decide' }
  return (
    <div className="orb-space-question" data-letter={letter || undefined}>
      <h1 className="orb-hidden">{run.question}</h1>
      <div className="orb-space-flow">
        <div className="orb-space-head"><RunHead run={run} runtime={runtime} size={64} /></div>
        <Tabs defaultValue="answer" className="orb-space-work">
          <TabsList aria-label="Parts of this question" className="orb-tabs">
            <TabsTab value="answer">Answer</TabsTab>
            <TabsTab value="work">Work</TabsTab>
            <TabsTab value="cost">Cost</TabsTab>
            <TabsTab value="notes">Notes</TabsTab>
          </TabsList>
          <TabsPanel value="answer">
            {run.answer || run.claims.length ? <Findings run={run} /> : <p className="orb-desk-quiet">Findings appear here as soon as there is something to stand on.</p>}
          </TabsPanel>
          <TabsPanel value="work"><Steps run={run} /></TabsPanel>
          <TabsPanel value="cost"><Spend run={run} /><Crew run={run} /></TabsPanel>
          <TabsPanel value="notes"><Notes run={run} runtime={runtime} /></TabsPanel>
        </Tabs>
        {(letter || run.halt || run.receipts.length > 0) && (
          <section id="decision" ref={paper} className="orb-space-paper" aria-labelledby="decision-title">
            <h2 id="decision-title" className="orb-hidden">{letter ? 'Letter and decision' : 'What needs you'}</h2>
            {letter && <Letter run={run} runtime={runtime} locked={!request} />}
            <div id="yes" ref={card} className="orb-space-front">
              {run.halt
                ? <div className="orb-glass"><Halted run={run} runtime={runtime} /></div>
                : request
                  ? <Approval key={request.id} request={request} run={run} runtime={runtime} className="orb-glass" />
                  : run.receipts.map((r) => <Receipt key={r.reference} receipt={r} />)}
            </div>
          </section>
        )}
      </div>
      {way && <div className="orb-space-way"><ButtonLink href={way.to}>{way.say}</ButtonLink></div>}
    </div>
  )
}
