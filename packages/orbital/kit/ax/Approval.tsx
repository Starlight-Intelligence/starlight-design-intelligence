'use client'

import { useEffect, useId, useState } from 'react'
import { Button } from '../ui/Button'
import { money, standing, type Receipt as Proof, type Request, type Run, type Runtime } from './contracts'

type Props = { request: Request; run: Run; runtime: Runtime; className?: string }

/** The sheet can appear under a moving finger. Its yes listens once these words have been up this long. */
const ARM_MS = 500

/**
 * One decision about one exact action. The fingerprint covers everything on the sheet and the text
 * behind it, so an approval cannot be carried over to anything else. Agents may read it and prepare
 * it. `data-agent-confirm` tells the ones that use the UI SDK bridge to leave the yes to a person,
 * and a click made by a script does nothing. Your server still has to check: a page can be changed.
 */
export function Approval({ request, run, runtime, className }: Props) {
  const id = useId()
  const { intent } = request
  const late = standing(run) === 'out of date'
  // The fingerprint covers the action. The reasons beside it can change on their own, so they count too.
  const words = [request.id, request.print, request.why, request.ifNot, request.undo, request.yes].join('\n')
  const [read, setRead] = useState('')
  useEffect(() => {
    const timer = setTimeout(() => setRead(words), ARM_MS)
    // Forget the old words at every change, or a text that comes back would be ready at once.
    return () => { clearTimeout(timer); setRead('') }
  }, [words])
  return (
    <section className={['orb-approval', className].filter(Boolean).join(' ')} aria-labelledby={`${id}t`} aria-describedby={`${id}d`}>
      <h3 className="orb-title" id={`${id}t`}>{intent.action}</h3>
      <p id={`${id}d`} className="orb-approval-why">{request.why}</p>
      <dl className="orb-lines">
        {intent.lines.map((l) => <div key={l.label}><dt>{l.label}</dt><dd>{l.value}</dd></div>)}
        {intent.total && <div data-total=""><dt>Cost</dt><dd className="orb-figures">{money(intent.total)}</dd></div>}
      </dl>
      {late && <p className="orb-approval-late">You changed this after the check. The second reader has not seen this version.</p>}
      <ul className="orb-approval-facts">
        <li>{request.ifNot}</li>
        <li>{request.undo}</li>
      </ul>
      <div className="orb-approval-act">
        <Button tone="line" onClick={() => runtime.decide(request.id, request.print, 'declined')}>Not now</Button>
        <Button
          data-agent-confirm={`${intent.action}${intent.total ? ` for ${money(intent.total)}` : ''}`}
          disabled={!request.print || read !== words}
          focusableWhenDisabled
          onClick={(press) => { if (press.nativeEvent.isTrusted) runtime.decide(request.id, request.print, 'approved') }}
        >
          {request.yes}{intent.total && <span className="orb-figures">{money(intent.total)}</span>}
        </Button>
      </div>
      <p className="orb-note">Good for this exact version, once. Fingerprint <code>{request.print.slice(0, 8) || 'on its way'}</code></p>
    </section>
  )
}

const when = (iso: string) => new Date(iso).toLocaleString('en-IE', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })

/** Proof of what ran. Approved and completed are two different moments. */
export function Receipt({ receipt }: { receipt: Proof }) {
  const { intent } = receipt
  return (
    <section className="orb-receipt" aria-label={`Receipt ${receipt.reference}`}>
      <h3>Receipt</h3>
      <p>{intent.action}</p>
      <dl className="orb-lines">
        {intent.lines.map((l) => <div key={l.label}><dt>{l.label}</dt><dd>{l.value}</dd></div>)}
        {intent.total && <div data-total=""><dt>Paid</dt><dd className="orb-figures">{money(intent.total)}</dd></div>}
        <div><dt>Approved</dt><dd>By you, {when(receipt.approvedAt)}</dd></div>
        <div><dt>Completed</dt><dd>{when(receipt.completedAt)}</dd></div>
        <div><dt>Reference</dt><dd><code>{receipt.reference}</code></dd></div>
      </dl>
    </section>
  )
}
