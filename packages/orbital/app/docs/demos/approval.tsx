'use client'

import { useRef, useState } from 'react'
import { LEASE } from '../../../content/lease'
import { Approval, Receipt } from '../../../kit/ax/Approval'
import { openRequest, version } from '../../../kit/ax/contracts'
import { Outcome } from '../../../kit/ax/outcome'
import { scripted, type Fate } from '../../../kit/ax/scripted'
import { useRun, useRuntime } from '../../../kit/ax/use-run'
import { Button } from '../../../kit/ui/Button'

const FATES: [Fate, string][] = [['arrives', 'It arrives'], ['refused', 'It fails'], ['lost', 'It gets lost']]

export default function Demo() {
  const [round, again] = useState(0)
  return <Round key={round} onAgain={() => again(round + 1)} />
}

function Round({ onAgain }: { onAgain: () => void }) {
  const [fate, setFate] = useState<Fate>('arrives')
  const [acts, setActs] = useState(0)
  const now = useRef(fate)
  now.current = fate
  const runtime = useRuntime(() => scripted(LEASE, { ahead: LEASE.beats.length, travel: { takes: 900, fate: () => now.current }, onAct: () => setActs((n) => n + 1) }))
  const run = useRun(runtime)
  const request = openRequest(run)
  const last = run.requests.at(-1)
  return (
    <div className="orb-hand">
      {request
        ? <Approval request={request} run={run} runtime={runtime} />
        : !run.receipts.length && <Outcome>{last?.state === 'approved' ? `You said yes to version ${version(last.print)}. It is under way.` : 'You said not now. Nothing is sent.'}</Outcome>}
      {run.receipts.map((r) => <Receipt key={r.reference} receipt={r} ended={run.ended?.[r.reference]} />)}
      <div className="orb-row" role="group" aria-label="What happens to your answer">
        {FATES.map(([id, say]) => <button key={id} type="button" className="orb-chip" aria-pressed={fate === id} onClick={() => setFate(id)}>{say}</button>)}
        <Button tone="quiet" size="small" onClick={onAgain}>Start again</Button>
      </div>
      <p className="orb-note">Choose what happens to your answer on its way. Letters posted so far: {acts}</p>
    </div>
  )
}
