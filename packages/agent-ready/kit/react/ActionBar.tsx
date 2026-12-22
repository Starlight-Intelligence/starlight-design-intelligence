'use client'
import { Button } from '@ui-sdk/react/button'
import { useEffect, useRef, useState } from 'react'
import { ARM_MS, type Verdict } from '../core/desk'
import { describe, formatMoney, type Intent } from '../core/intent'
import type { Journey } from './use-journey'

const NOTICE: Partial<Record<Verdict, string>> = {
  changed: 'Something changed while your agent was waiting, so the question closed. Nothing was sent.',
  declined: 'You said no. Nothing was sent.',
  expired: 'The question timed out. Nothing was sent.',
}

export type ActionBarProps = {
  journey: Journey
  intent: Intent
  ready?: boolean
  /** Ends the sentence "Your agent wants to…", such as "place this order". */
  ask: string
  /** Said next to the button when it cannot be pressed yet. */
  blocked?: string
}

/** The total, the button that commits, and the question for the person when an agent presses it. */
export function ActionBar({ journey, intent, ask, ready = true, blocked }: ActionBarProps) {
  const { desk, waiting, last, status, press } = journey
  const notice = status === 'failed' ? 'We could not confirm that this went through. You can safely try again: the same request is never carried out twice.' : last ? NOTICE[last] : undefined
  return (
    <div className="ar-bar" data-waiting={waiting ? '' : undefined}>
      <div className="ar-commit">
        {intent.total ? <p className="ar-total"><span>Total</span><strong>{formatMoney({ ...intent.total, per: undefined })}</strong>{intent.total.per ? <small>a {intent.total.per}</small> : null}</p> : <p className="ar-total" />}
        <Button className="ar-primary" disabled={!ready} data-agent-confirm={describe(intent)} onClick={press} pendingAnnouncement="Sending">
          {intent.action}
        </Button>
      </div>
      {/* For the eyes only: the button itself tells a screen reader. */}
      {status === 'sending' ? <p className="ar-hint ar-sending" aria-hidden="true">Sending…</p> : null}
      {!ready && blocked ? <p className="ar-hint">{blocked}</p> : null}
      {/* Hidden from the agent: it can ask the question and cannot see or press the answer. */}
      <div data-agent-hidden aria-live="polite">
        {waiting ? <Question intent={waiting} ask={ask} onApprove={(t) => desk.approve(t)} onDecline={() => desk.decline()} /> : null}
        {!waiting && notice ? <p className="ar-notice">{notice}</p> : null}
      </div>
    </div>
  )
}

function Question({ intent, ask, onApprove, onDecline }: { intent: Intent; ask: string; onApprove: (trusted: boolean) => boolean; onDecline: () => void }) {
  const box = useRef<HTMLDivElement>(null)
  const [armed, setArmed] = useState(false)
  useEffect(() => {
    // A little longer than the desk's own wait, so a button that looks ready always is.
    const timer = setTimeout(() => setArmed(true), ARM_MS + 50)
    return () => clearTimeout(timer)
  }, [])
  // Brings the question into view. Focus stays where it is, so a key press meant for a field cannot approve.
  // The braces matter: newer browsers return a promise here, and React would take it for a cleanup function.
  useEffect(() => {
    box.current?.scrollIntoView({ block: 'nearest' })
  }, [])
  return (
    <div ref={box} className="ar-question" role="group" aria-label="Your agent needs an answer">
      <p className="ar-ask">Your agent wants to {ask}</p>
      <dl>
        {intent.lines.map((l) => <div key={l.label}><dt>{l.label}</dt><dd>{l.value}</dd></div>)}
        {intent.total ? <div className="ar-sum"><dt>Total</dt><dd>{formatMoney(intent.total)}</dd></div> : null}
      </dl>
      <div className="ar-answers">
        <button type="button" className="ar-yes" aria-disabled={!armed} onClick={(e) => onApprove(e.nativeEvent.isTrusted)}>
          Approve{intent.total ? ` ${formatMoney(intent.total)}` : ''}
        </button>
        <button type="button" className="ar-no" onClick={onDecline}>Decline</button>
      </div>
      <p className="ar-small">This covers exactly what you see. Any change closes the question.</p>
    </div>
  )
}
