'use client'
import { Button } from '@ui-sdk/react/button'
import { useEffect, useRef } from 'react'
import { formatMoney } from '../core/intent'
import type { Receipt } from '../core/receipt'

export function ReceiptCard({ receipt, title, again, onAgain }: { receipt: Receipt; title: string; again: string; onAgain: (person: boolean) => void }) {
  const { intent, by, again: sentAgain, reference, signed, proof, completedAt, fingerprint } = receipt
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    heading.current?.focus({ preventScroll: true })
  }, [])
  return (
    <div className="ar-receipt">
      <h1 ref={heading} tabIndex={-1}>{title}</h1>
      <p>{by === 'person' ? 'This came from a click on this page.' : 'You approved it, and your agent pressed the button.'}{proof ? ' Your passkey confirmed exactly this.' : ''}{sentAgain ? ' It was sent more than once. It counts once.' : ''}</p>
      <dl>
        <div><dt>Reference</dt><dd>{reference}</dd></div>
        {intent.lines.map((l) => <div key={l.label}><dt>{l.label}</dt><dd>{l.value}</dd></div>)}
        {intent.total ? <div className="ar-sum"><dt>Total</dt><dd>{formatMoney(intent.total)}</dd></div> : null}
        <div><dt>Confirmed</dt><dd><time dateTime={completedAt}>{new Date(completedAt).toLocaleString('en-IE', { dateStyle: 'medium', timeStyle: 'medium' })}</time></dd></div>
      </dl>
      {fingerprint && !signed ? <details><summary>Fingerprint</summary><code>{fingerprint}</code><p className="ar-small">Recompute it to see whether this receipt was edited.</p></details> : null}
      <div className="ar-after">
        {/* An agent reads the names of controls and not the text around them, so the reference is in the name. */}
        <Button className="ar-no" aria-label={`${again}. ${title}: ${reference}`} onClick={(e) => onAgain(e.nativeEvent?.isTrusted === true)}>{again}</Button>
        {signed ? <a className="ar-link" href={`data:text/plain,${encodeURIComponent(signed)}`} download={`${reference}.receipt.txt`}>Save the signed receipt</a> : null}
      </div>
    </div>
  )
}
