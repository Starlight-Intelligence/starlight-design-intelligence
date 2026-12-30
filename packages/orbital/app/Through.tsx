'use client'

import { useState } from 'react'
import { PROOF, THROUGH } from '../content/orbital'
import { Gate } from '../kit/site/Gate'
import { LiveRun } from './company/LiveRun'

/** Through the ring and into a working product. The run starts the moment it can be seen through the glass. */
export function Through() {
  const [seen, see] = useState(false)
  return (
    <Gate
      id="working"
      later
      onSight={() => see(true)}
      beyond={(
        <div className="orb-frame orb-working">
          <h2 className="orb-hidden">An agent at work on a sample lease</h2>
          <LiveRun go={seen} heads={PROOF} ahead={5} />
        </div>
      )}
    >
      <h2 className="orb-display">{THROUGH.title}</h2>
      <p className="orb-lead">{THROUGH.text}</p>
    </Gate>
  )
}
