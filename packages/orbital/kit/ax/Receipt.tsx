'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { fingerprint, money, version, type Ended, type Intent, type Receipt as Proof } from './contracts'
import { useHandOver } from './outcome'

const when = (iso: string) => new Date(iso).toLocaleString('en-IE', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })

const clock = (iso: string) => new Date(iso).toLocaleTimeString('en-IE', { hour: '2-digit', minute: '2-digit' })
const sameDay = (a: string, b: string) => new Date(a).toDateString() === new Date(b).toDateString()

/**
 * The version a yes covered, worked out again from what is on the receipt, so it cannot say anything
 * else. The receipt's own `fingerprint` is another thing: it covers the receipt with its times.
 */
function useCovered(intent: Intent) {
  const [print, set] = useState<string | null>('')
  useEffect(() => {
    let gone = false
    void fingerprint(intent).then((p) => { if (!gone) set(p) })
    return () => { gone = true }
  }, [intent])
  return print === null ? 'not known in this browser' : version(print) || 'on its way'
}

type Props = {
  receipt: Proof
  /** Set this when the version changed after the yes. The receipt stays, and says when and what. */
  ended?: Ended
  /** Leaves out what already stands beside it on the screen: the details, the reference and when it was done. */
  short?: boolean
  /** One line that opens, for receipts that are kept but are not what matters now. */
  folded?: boolean
  /** What a person can do next. It stands at the foot of the receipt. */
  children?: ReactNode
}

/** Proof of what a person agreed to, and of what ran. Approved and completed are two different moments. */
export function Receipt({ receipt, ended, short, folded, children }: Props) {
  const { intent } = receipt
  const covered = useCovered(intent)
  const box = useRef<HTMLElement>(null)
  useHandOver(box)
  const body = (
    <>
      <div className="orb-versions">
        <p><span>{ended ? 'Your yes was for version' : 'Your yes covers version'}</span> <code>{covered}</code></p>
        {ended?.now && <p data-now=""><span>It is now version</span> <code>{version(ended.now)}</code></p>}
      </div>
      <dl className="orb-lines">
        {!short && intent.lines.map((l) => <div key={l.label}><dt>{l.label}</dt><dd>{l.value}</dd></div>)}
        {intent.total && <div data-total=""><dt>Paid</dt><dd className="orb-figures">{money(intent.total)}</dd></div>}
        <div><dt>Approved</dt><dd>By you, {when(receipt.approvedAt)}</dd></div>
        {!short && <div><dt>Completed</dt><dd>{when(receipt.completedAt)}</dd></div>}
        {ended && <div data-unknown=""><dt>Ended</dt><dd>{sameDay(receipt.approvedAt, ended.at) ? clock(ended.at) : when(ended.at)}. {ended.what}</dd></div>}
        {!short && <div><dt>Reference</dt><dd><code>{receipt.reference}</code></dd></div>}
      </dl>
      {children}
    </>
  )
  const name = `Receipt ${receipt.reference}`
  if (folded) return <details className="orb-receipt" data-folded="" data-ended={ended ? '' : undefined} aria-label={name}><summary>Receipt for <code>{covered}</code>. {ended ? 'No longer counts' : 'Counts'}</summary>{body}</details>
  return (
    <section ref={box} className="orb-receipt" aria-label={name} data-ended={ended ? '' : undefined} data-outcome="" tabIndex={-1}>
      <h3>Receipt</h3>
      <p>{ended ? 'Your yes no longer counts' : short ? 'Your yes counts' : intent.action}</p>
      {body}
    </section>
  )
}
