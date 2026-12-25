'use client'

import { Checkbox, CheckboxIndicator } from '@ui-sdk/react/checkbox'
import { useEffect, useId, useRef, useState } from 'react'
import { Button } from '../ui/Button'
import { money, ranOut, standing, type Receipt as Proof, type Request, type Run, type Runtime } from './contracts'
import type { Rule } from './rules'
import { Why } from './Why'

type Props = {
  request: Request
  run: Run
  runtime: Runtime
  className?: string
  /**
   * Offers to stop asking for this one kind of action. The page shows the limits of the rule in words.
   * Never shown when the risk is high. Your server keeps the rule and checks it with `may`.
   */
  offer?: { rule: Rule; onGive: (rule: Rule) => void }
}

/** The sheet can appear under a moving finger. Its yes listens once these words have been up this long. */
const ARM_MS = 500

const clock = (iso: string) => new Date(iso).toLocaleTimeString('en-IE', { hour: '2-digit', minute: '2-digit' })
const day = (iso: string) => new Date(iso).toLocaleDateString('en-IE', { day: 'numeric', month: 'long' })
const limits = ({ upTo, until }: Rule) => [upTo && `Up to ${money(upTo)} each time`, until && `until ${day(until)}`].filter(Boolean).join(', ')

/** True from the moment the time is over. One timer, set for that moment. */
function useOver(until?: string) {
  const [over, setOver] = useState(false)
  useEffect(() => {
    setOver(ranOut({ until }))
    if (!until) return
    let timer: ReturnType<typeof setTimeout>
    // A timer cannot wait longer than about 24 days, and a laptop that slept wakes up late.
    const look = () => { clearTimeout(timer); const left = Date.parse(until) - Date.now(); if (left <= 0) setOver(true); else timer = setTimeout(look, Math.min(left, 2 ** 31 - 1)) }
    look()
    document.addEventListener('visibilitychange', look)
    return () => { clearTimeout(timer); document.removeEventListener('visibilitychange', look) }
  }, [until])
  return over
}

/**
 * One decision about one exact action. The fingerprint covers everything on the sheet and the text
 * behind it, so an approval cannot be carried over to anything else. Agents may read it and prepare
 * it. `data-agent-confirm` tells the ones that use the UI SDK bridge to leave the yes to a person,
 * and a click made by a script does nothing. Your server still has to check: a page can be changed.
 */
export function Approval({ request, run, runtime, className, offer }: Props) {
  const id = useId()
  const { intent, risk } = request
  const high = risk?.level === 'high'
  const late = standing(run) === 'out of date'
  const over = useOver(request.until)
  // The fingerprint covers the action. The reasons beside it can change on their own, so they count too.
  const words = [request.id, request.print, request.why, request.ifNot, request.undo, request.yes, risk?.level, risk?.why, request.until].join('\n')
  const [read, setRead] = useState('')
  const [ticked, setTicked] = useState('')
  const [always, setAlways] = useState('')
  const [no, setNo] = useState(false)
  const back = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    const timer = setTimeout(() => setRead(words), ARM_MS)
    // Forget the old words at every change, or a text that comes back would be ready at once.
    return () => { clearTimeout(timer); setRead(''); setTicked(''); setAlways('') }
  }, [words])
  const cost = intent.total ? ` for ${money(intent.total)}` : ''

  if (over) {
    return (
      <section className={['orb-approval', className].filter(Boolean).join(' ')} aria-labelledby={`${id}t`} role="status">
        <h3 className="orb-title" id={`${id}t`}>This question ran out</h3>
        <p className="orb-approval-why">{intent.action}{cost}. You had until {clock(request.until!)}. No answer is not a yes, so nothing happened.</p>
        {runtime.askAgain && <div className="orb-approval-act"><Button tone="line" onClick={() => runtime.askAgain!(request.id)}>Show it to me again</Button></div>}
      </section>
    )
  }

  return (
    <section className={['orb-approval', className].filter(Boolean).join(' ')} data-risk={risk?.level} aria-labelledby={`${id}t`} aria-describedby={`${id}d`}>
      <h3 className="orb-title" id={`${id}t`}>{intent.action}</h3>
      <p id={`${id}d`} className="orb-approval-why">{request.why}</p>
      <dl className="orb-lines">
        {intent.lines.map((l) => <div key={l.label}><dt>{l.label}</dt><dd>{l.value}</dd></div>)}
        {intent.total && <div data-total=""><dt>Cost</dt><dd className="orb-figures">{money(intent.total)}</dd></div>}
      </dl>
      {late && <p className="orb-approval-late">You changed this after the check. The second reader has not seen this version.</p>}
      {high && <p className="orb-approval-late"><strong>High risk.</strong> {risk.why}</p>}
      <ul className="orb-approval-facts">
        {risk && !high && <li>Low risk. {risk.why}</li>}
        <li>{request.ifNot}</li>
        <li>{request.undo}</li>
      </ul>
      {no
        ? <Why reasons={request.reasons ?? []} onBack={() => { setNo(false); requestAnimationFrame(() => back.current?.focus()) }} onSay={(because) => runtime.decide(request.id, request.print, 'declined', because)} />
        : (
          <>
            {high && (
              <label className="orb-tick" data-agent-hidden="">
                <Checkbox className="orb-check" checked={ticked === words} onCheckedChange={(on, press) => setTicked(on === true && press.event?.isTrusted ? words : '')}><CheckboxIndicator aria-hidden="true" /></Checkbox>
                <span>I have read what happens</span>
              </label>
            )}
            {offer && !high && !offer.rule.locked && (
              <label className="orb-tick" data-agent-hidden="">
                <Checkbox className="orb-check" checked={always === words} onCheckedChange={(on, press) => setAlways(on === true && press.event?.isTrusted ? words : '')}><CheckboxIndicator aria-hidden="true" /></Checkbox>
                <span>Stop asking me to {offer.rule.name.toLowerCase()} <small>{limits(offer.rule) || 'Until you take it back'}.</small></span>
              </label>
            )}
            <div className="orb-approval-act">
              <Button ref={back} tone="line" onClick={() => (request.reasons ? setNo(true) : runtime.decide(request.id, request.print, 'declined'))}>Not now</Button>
              <Button
                data-agent-confirm={`${intent.action}${cost}`}
                disabled={!request.print || read !== words || (high && ticked !== words)}
                focusableWhenDisabled
                onClick={(press) => {
                  // Asked again here: a page that slept can still show a yes that has run out.
                  if (!press.nativeEvent.isTrusted || ranOut(request)) return
                  if (offer && !high && always === words) offer.onGive(offer.rule)
                  runtime.decide(request.id, request.print, 'approved')
                }}
              >
                {request.yes}{intent.total && <span className="orb-figures">{money(intent.total)}</span>}
              </Button>
            </div>
          </>
        )}
      <p className="orb-note">Good for this exact version, once{request.until ? `, until ${clock(request.until)}` : ''}. Fingerprint <code>{request.print.slice(0, 8) || 'on its way'}</code></p>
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
