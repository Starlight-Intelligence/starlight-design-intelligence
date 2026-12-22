'use client'

import { useState } from 'react'
import { LiveRun } from '../../company/LiveRun'
import { Gate } from '../../../kit/site/Gate'
import { ButtonLink } from '../../../kit/ui/Button'

export default function Demo() {
  const [seen, see] = useState(false)
  return (
    <Gate id="inside" onSight={() => see(true)} beyond={<div className="orb-frame"><LiveRun go={seen} /></div>}>
      <h1 className="orb-display">Come through</h1>
      <p className="orb-lead">Scroll in this window. What waits behind the ring is real, and it works.</p>
      <ButtonLink href="#inside">Go inside</ButtonLink>
    </Gate>
  )
}
