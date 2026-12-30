'use client'

import { useState } from 'react'
import { PARTIES } from '../../../content/lease'
import { Halted } from '../../../kit/ax/Halted'
import { still } from '../../../kit/ax/scripted'

export default function Demo() {
  const [runtime] = useState(() => still([
    { type: 'begin', question: 'Should we renew the lease?' },
    { type: 'state', state: 'interrupted', halt: { cause: 'connection', reason: 'The connection dropped', kept: '4 finished steps are kept', notDone: 'Nothing will be sent twice', unknown: 'Whether the letter was handed in' } },
  ], PARTIES, 6))
  return <Halted run={runtime.get()} runtime={runtime} />
}
