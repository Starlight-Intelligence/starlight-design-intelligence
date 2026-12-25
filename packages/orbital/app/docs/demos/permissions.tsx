'use client'

import { useState } from 'react'
import { MACHINE, RENT, RULES } from '../../../content/release'
import { Approval } from '../../../kit/ax/Approval'
import { describe, openRequest } from '../../../kit/ax/contracts'
import { Permissions } from '../../../kit/ax/Permissions'
import { give, may } from '../../../kit/ax/rules'
import { scripted } from '../../../kit/ax/scripted'
import { useRun, useRuntime } from '../../../kit/ax/use-run'

export default function Demo() {
  const [rules, setRules] = useState(() => RULES.map((r) => (r.action === RENT.action ? { ...r, level: 'ask' as const, given: undefined, until: undefined } : r)))
  const runtime = useRuntime(() => scripted(MACHINE, { ahead: 1 }))
  const run = useRun(runtime)
  const request = openRequest(run)
  const { level, why } = may(rules, { action: RENT.action, amount: { amount: 1.2, currency: 'EUR' } })
  return (
    <div className="orb-hand">
      {request
        ? <Approval request={request} run={run} runtime={runtime} offer={{ rule: RENT, onGive: (rule) => setRules((now) => give(now, rule)) }} />
        : <p role="status">{describe(run)}. Next time it {level === 'alone' ? 'goes ahead' : level === 'ask' ? 'asks you' : 'leaves it'}: {why.toLowerCase()}.</p>}
      <Permissions agent="Checker" rules={rules} onChange={setRules} />
    </div>
  )
}
