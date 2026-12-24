'use client'

import { useState } from 'react'
import { PAST } from '../../../content/desk'
import { RunList } from '../../../kit/ax/RunList'
import { still } from '../../../kit/ax/scripted'

export default function Demo() {
  const [runs] = useState(() => PAST.map((p) => ({ id: p.id, title: p.title, when: p.when, progress: p.progress, run: still(p.events, p.parties, p.limit).get() })))
  const [current, open] = useState(runs[0]?.id)
  return <RunList runs={runs} current={current} onOpen={open} />
}
