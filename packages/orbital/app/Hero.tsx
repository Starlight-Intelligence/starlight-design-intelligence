'use client'

import { useState } from 'react'
import { COUNTS, FIRST, PROOF } from '../content/orbital'
import { Split } from '../kit/launch/Split'
import { Gate } from '../kit/site/Gate'
import { ButtonLink } from '../kit/ui/Button'
import { LiveRun } from './company/LiveRun'

/** Through the ring and into a working product. The run starts the moment it can be seen through the glass. */
export function Hero() {
  const [seen, see] = useState(false)
  return (
    <Gate
      id="working"
      onSight={() => see(true)}
      beyond={(
        <div className="orb-frame orb-working">
          <h2 className="orb-hidden">An agent at work on a sample lease</h2>
          <LiveRun go={seen} heads={PROOF} ahead={5} />
        </div>
      )}
    >
      <h1 className="orb-display"><Split id="first-line" on={!!COUNTS} a={FIRST.title} b={FIRST.before} /></h1>
      <p className="orb-lead">{FIRST.text}</p>
      <div className="orb-row">
        <ButtonLink href="#yes" data-try="first-approval">Try an approval</ButtonLink>
        <ButtonLink href="#working" tone="line" data-try="first-work">Watch it work</ButtonLink>
      </div>
    </Gate>
  )
}
