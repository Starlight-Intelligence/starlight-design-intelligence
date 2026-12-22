'use client'

import { useState } from 'react'
import { HAND } from '../../content/private'
import { Approval } from '../../kit/ax/Approval'
import { openRequest } from '../../kit/ax/contracts'
import { Standing } from '../../kit/ax/Findings'
import { still } from '../../kit/ax/scripted'

/** One finished decision, on paper. The buttons answer, and this page says honestly that nothing happens. */
export function Hand() {
  const [runtime] = useState(() => still(HAND.events, HAND.parties, 5))
  const [said, say] = useState<string>()
  const run = runtime.get()
  return (
    <div id="hand" className="orb-leaf">
      <p className="orb-answer">{run.answer}</p>
      <Standing run={run} />
      <Approval request={openRequest(run)!} run={run} runtime={{ ...runtime, decide: (_, __, d) => say(d === 'approved' ? 'In a real office the payment would leave now, and this sheet would become the receipt.' : 'Nothing is paid. On a real desk it would ask again on 11 December.') }} />
      <p role="status" className="orb-text">{said}</p>
    </div>
  )
}
