'use client'

import { useState } from 'react'
import { PROOF } from '../content/orbital'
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
      <h1 className="orb-display">Build AI that people trust at first sight</h1>
      <p className="orb-lead">Orbital is a design kit for AI companies: five finished sites, the screens your agents work in, and three looks. All of it in React code you own.</p>
      <div className="orb-row">
        <ButtonLink href="#working">Watch it work</ButtonLink>
        <ButtonLink href="/docs/" tone="line">Read the docs</ButtonLink>
      </div>
    </Gate>
  )
}
