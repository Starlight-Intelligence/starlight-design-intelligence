'use client'

import { Checkbox, CheckboxIndicator } from '@ui-sdk/react/checkbox'
import { useEffect, useId, useRef, useState, type KeyboardEvent, type MouseEvent, type ReactNode } from 'react'
import { Button } from '../ui/Button'
import { useArmed } from './armed'
import { canonical, money, ranOut, Refused, standing, version, type Request, type Run, type Runtime } from './contracts'
import { show, useHandOver } from './outcome'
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

const clock = (iso: string) => new Date(iso).toLocaleTimeString('en-IE', { hour: '2-digit', minute: '2-digit' })
const day = (iso: string) => new Date(iso).toLocaleDateString('en-IE', { day: 'numeric', month: 'long' })
const limits = ({ upTo, until }: Rule) => [upTo && `Up to ${money(upTo)} each time`, until && `until ${day(until)}`].filter(Boolean).join(', ')

/** True from the moment the time is over, or when it cannot be read. `first` runs just before the page changes. */
function useOver(until: string | undefined, first: () => void) {
  const [over, setOver] = useState(false)
  const before = useRef(first)
  useEffect(() => { before.current = first })
  useEffect(() => {
    setOver(false)
    if (!until) return
    let timer: ReturnType<typeof setTimeout>
    // A timer cannot wait longer than about 24 days, and a laptop that slept wakes up late.
    const look = () => { clearTimeout(timer); if (ranOut({ until })) { before.current(); setOver(true) } else timer = setTimeout(look, Math.min(Date.parse(until) - Date.now(), 2 ** 31 - 1)) }
    look()
    document.addEventListener('visibilitychange', look)
    return () => { clearTimeout(timer); document.removeEventListener('visibilitychange', look) }
  }, [until])
  return over
}

/**
 * Gives the permission once this exact yes was accepted, also when the sheet is gone by then.
 * A yes that was refused leaves nothing behind: a changed text or the next press ends the wait.
 */
function giveWhenApproved(runtime: Runtime, { id, print }: Request, give: () => void) {
  const look = () => {
    const now = runtime.get().requests.find((r) => r.id === id)
    if (now?.state === 'open' && now.print === print) return
    off()
    if (now?.state === 'approved' && now.print === print) give()
  }
  const off = runtime.subscribe(look)
  return off
}

type Decision = 'approved' | 'declined'
/**
 * An answer on its way. `failed`: nothing was done. `lost`: nobody knows. `there`: it arrived.
 * It belongs to one request in one version, so it keeps both.
 */
type Sent = { id: string; print: string; decision: Decision; state: 'going' | 'failed' | 'lost' | 'looking' | 'there'; says?: string; always?: boolean }

/** A key that is held down presses a button again and again, and a double press presses it twice. Both mean one answer. */
const once = {
  onKeyDown: (event: KeyboardEvent) => { if (event.repeat && (event.key === 'Enter' || event.key === ' ')) event.preventDefault() },
}
const again = (press: MouseEvent) => press.nativeEvent.detail > 1

/**
 * One decision about one exact action. The fingerprint covers everything on the sheet and the text
 * behind it, so an approval cannot be carried over to anything else. Agents may read it and prepare
 * it. `data-agent-confirm` tells the ones that use the UI SDK bridge to leave the yes to a person,
 * and a click made by a script does nothing. Your server still has to check: a page can be changed.
 *
 * While an answer is on its way nothing else can be pressed, also when the words change meanwhile.
 * A lost answer is looked up before anything is asked again. Do not give this part a `key` that
 * changes with the request, or it forgets that an answer is still out.
 */
export function Approval({ request, run, runtime, className, offer }: Props) {
  const id = useId()
  const { intent, risk } = request
  const high = risk?.level === 'high'
  const late = standing(run) === 'out of date'
  const box = useRef<HTMLElement>(null), title = useRef<HTMLHeadingElement>(null), back = useRef<HTMLButtonElement>(null), failed = useRef<HTMLParagraphElement>(null)
  const held = useRef(false), waiting = useRef<() => void>(() => {})
  const [sent, setSent] = useState<Sent | null>(null)
  const isOut = (answer: Sent | null) => !!answer && ['going', 'lost', 'looking'].includes(answer.state)
  // An answer that arrived, or never did, says nothing about the next question.
  const mine: Sent | null = sent && (isOut(sent) || (sent.id === request.id && sent.print === request.print)) ? sent
    : request.unanswered ? { id: request.id, print: request.print, decision: request.unanswered, state: 'lost' } : null
  const out = isOut(mine)
  const over = useOver(request.until, () => { held.current = !!box.current?.contains(document.activeElement) })
  useEffect(() => { if (over && held.current) title.current?.focus() }, [over])
  useHandOver(box)
  // The outcome gets the focus, because the button that was pressed is gone or has a new meaning.
  const state = mine?.state
  const first = useRef(state)
  useEffect(() => {
    if (first.current === state) return
    first.current = state
    if (state === 'failed') show(failed.current)
    if (state === 'lost' || state === 'there') show(title.current)
    // The words changed while the old answer was out. Now that it is settled, the new question is here.
    if (!state && document.activeElement === document.body) show(title.current)
  }, [state])
  // The fingerprint covers the action. What stands beside it can change on its own, so it counts too.
  const words = [request.id, request.print, request.why, request.ifNot, request.undo, request.yes, risk?.level, risk?.why, request.until, canonical(offer?.rule ?? null), out ? 'out' : ''].join('\n')
  const armed = useArmed(words)
  // Each of these belongs to the words it was said about, and falls away with them.
  const [ticked, setTicked] = useState(''), [always, setAlways] = useState(''), [no, setNo] = useState('')
  useEffect(() => () => { setTicked(''); setAlways(''); setNo('') }, [words])
  const cost = intent.total ? ` for ${money(intent.total)}` : ''
  const tick = (on: boolean, event: Event | undefined, set: (words: string) => void) => set(on && event?.isTrusted ? words : '')

  const busy = useRef(false)
  const gone = useRef(false)
  useEffect(() => { gone.current = false; return () => { gone.current = true } }, [])
  /** Follows one promise to its end. Everything else waits until then. */
  const wait = async (answer: Sent, way: Promise<Sent>) => {
    busy.current = true
    setSent(answer)
    const now = await way
    busy.current = false
    if (!gone.current) setSent(now)
  }
  const decide = (decision: Decision, because?: string, gives?: () => void) => {
    if (busy.current || out || mine?.state === 'there') return
    waiting.current()
    waiting.current = gives ? giveWhenApproved(runtime, request, gives) : () => {}
    const answer = { id: request.id, print: request.print, decision, always: !!gives }
    // Sent once and never by itself again. What fails before it leaves has failed, and what fails later is not known.
    let way: void | Promise<unknown>
    try { way = runtime.decide(request.id, request.print, decision, because) } catch (error) { way = Promise.reject(error) }
    if (typeof way?.then !== 'function') { setSent(null); return }
    void wait({ ...answer, state: 'going' }, way.then(
      // The server may have had another answer to this request before. What it says is what counts.
      (has) => ({ ...answer, decision: has === 'approved' || has === 'declined' ? has : decision, state: 'there' }),
      (error: unknown) => (error instanceof Refused ? { ...answer, state: 'failed', says: error.message } : { ...answer, state: 'lost' }),
    ))
  }
  const lookUp = () => {
    if (busy.current || !mine || !runtime.lookUp) return
    const answer = mine
    void wait({ ...answer, state: 'looking' }, runtime.lookUp(answer.id, answer.print).then(
      (found) => (found === 'nothing' ? { ...answer, state: 'failed', says: 'It never arrived.' } : { ...answer, decision: found, state: 'there' }),
      () => ({ ...answer, state: 'lost', says: 'It is still not known.' }),
    ))
  }

  const yours = mine?.decision === 'declined' ? 'no' : 'yes'
  const going = mine?.state === 'going' ? mine.decision : undefined
  const said = going ? `Sending your ${yours}` : mine?.state === 'looking' ? 'Looking it up' : over && !mine ? `This question ran out: ${intent.action}. Nothing happened.` : ''

  return (
    <section ref={box} className={['orb-approval', className].filter(Boolean).join(' ')} data-risk={risk?.level} data-sent={mine?.state} aria-labelledby={`${id}t`} aria-describedby={request.why || mine || over ? `${id}d` : undefined} aria-busy={mine?.state === 'going' || mine?.state === 'looking' || undefined}>
      <p className="orb-hidden" role="status">{said}</p>
      {mine?.state === 'lost' || mine?.state === 'looking'
        ? (
          <>
            <h3 className="orb-title" id={`${id}t`} ref={title} tabIndex={-1}>Nobody knows yet whether your {yours} arrived</h3>
            <p id={`${id}d`} className="orb-approval-why">{mine.says} The answer got lost on its way back.{yours === 'yes' && ' It may already have happened.'} {runtime.lookUp ? 'Look it up before anything is tried again.' : 'Check where it should have arrived before anybody tries again.'}</p>
            <p className="orb-note">Your {yours} was for version <code>{version(mine.print)}</code></p>
            {runtime.lookUp && <div className="orb-approval-act"><Button {...once} disabled={mine.state === 'looking'} focusableWhenDisabled data-busy={mine.state === 'looking' || undefined} onClick={(press) => { if (!again(press)) lookUp() }}><Words now={mine.state === 'looking' ? 'Looking it up' : undefined}>Find out what happened</Words></Button></div>}
          </>
        )
        : mine?.state === 'there'
        ? (
          <>
            <h3 className="orb-title" id={`${id}t`} ref={title} data-outcome="" tabIndex={-1}>{yours === 'yes' ? 'Your yes arrived' : 'Your no arrived'}</h3>
            <p id={`${id}d`} className="orb-approval-why">{yours === 'yes' ? <>It covers version <code>{version(mine.print)}</code> and is under way.</> : request.ifNot}</p>
          </>
        )
        : over && !going
        ? (
          <>
            <h3 className="orb-title" id={`${id}t`} ref={title} data-outcome="" tabIndex={-1}>This question ran out</h3>
            <p id={`${id}d`} className="orb-approval-why">{intent.action}{cost}. {Number.isNaN(Date.parse(request.until!)) ? 'Its time limit could not be read.' : `You had until ${clock(request.until!)}.`} No answer is not a yes, so nothing happened.</p>
            <div className="orb-approval-act">
              {runtime.askAgain
                ? <Button tone="line" onClick={() => runtime.askAgain!(request.id)}>Show it to me again</Button>
                : <Button tone="line" onClick={() => decide('declined', 'The time to answer ran out')}>Close it and tell the agent</Button>}
            </div>
          </>
        )
        : (
          <>
            <h3 className="orb-title" id={`${id}t`} ref={title} data-outcome="" tabIndex={-1}>{intent.action}</h3>
            {request.why && <p id={`${id}d`} className="orb-approval-why">{request.why}</p>}
            <dl className="orb-lines">
              {intent.lines.map((l) => <div key={l.label}><dt>{l.label}</dt><dd>{l.value}</dd></div>)}
              {intent.total && <div data-total=""><dt>Cost</dt><dd className="orb-figures">{money(intent.total)}</dd></div>}
            </dl>
            {late && <p className="orb-approval-late">You changed this after the check. The second reader has not seen this version.</p>}
            {high && <p className="orb-approval-late"><strong>High risk.</strong> {risk.why}</p>}
            {(request.ifNot || request.undo || (risk && !high)) && (
              <ul className="orb-approval-facts">
                {risk && !high && <li>Low risk. {risk.why}</li>}
                {request.ifNot && <li>{request.ifNot}</li>}
                {request.undo && <li>{request.undo}</li>}
              </ul>
            )}
            {mine?.state === 'failed' && <p ref={failed} className="orb-approval-late" tabIndex={-1}><strong>Your {yours} did not get through.</strong> {mine.says} Nothing was done. You can answer again.</p>}
            {no === words && !going
              ? <Why reasons={request.reasons ?? []} onBack={() => { setNo(''); requestAnimationFrame(() => back.current?.focus()) }} onSay={(because) => decide('declined', because)} />
              : (
                <>
                  {high && (
                    <label className="orb-tick" data-agent-hidden="">
                      <Checkbox className="orb-check" disabled={!!going} checked={ticked === words || going === 'approved'} onCheckedChange={(on, press) => tick(on === true, press.event, setTicked)}><CheckboxIndicator aria-hidden="true" /></Checkbox>
                      <span>I have read what happens</span>
                    </label>
                  )}
                  {offer && !high && !offer.rule.locked && (
                    <label className="orb-tick" data-agent-hidden="">
                      <Checkbox className="orb-check" disabled={!!going} checked={always === words || (!!going && !!mine?.always)} onCheckedChange={(on, press) => tick(on === true, press.event, setAlways)}><CheckboxIndicator aria-hidden="true" /></Checkbox>
                      <span>Stop asking me to {offer.rule.name.toLowerCase()} <small>{limits(offer.rule) || 'Until you take it back'}.</small></span>
                    </label>
                  )}
                  <div className="orb-approval-act">
                    <Button ref={back} tone="line" {...once} disabled={!!going} focusableWhenDisabled data-busy={going === 'declined' || undefined} onClick={(press) => { if (!again(press)) { if (request.reasons) setNo(words); else decide('declined') } }}><Words now={going === 'declined' ? 'Sending' : undefined}>Not now</Words></Button>
                    <Button
                      {...once}
                      data-agent-confirm={`${intent.action}${cost}`}
                      data-busy={going === 'approved' || undefined}
                      disabled={!!going || !request.print || !armed || (high && ticked !== words)}
                      focusableWhenDisabled
                      onClick={(press) => {
                        // Asked again here: a page that slept can still show a yes that has run out.
                        if (!press.nativeEvent.isTrusted || again(press) || ranOut(request)) return
                        decide('approved', undefined, offer && !high && !offer.rule.locked && always === words ? () => offer.onGive(offer.rule) : undefined)
                      }}
                    >
                      <Words now={going === 'approved' ? 'Sending' : undefined}>{request.yes}{intent.total && <span className="orb-figures">{money(intent.total)}</span>}</Words>
                    </Button>
                  </div>
                </>
              )}
            <p className="orb-note">Your yes covers version <code>{version(request.print) || 'on its way'}</code> and nothing else. It counts once{request.until ? `, until ${clock(request.until)}` : ''}.</p>
          </>
        )}
    </section>
  )
}

/** What a button says while it is at work. The old words keep their room, so the button keeps its width. */
function Words({ now, children }: { now?: string; children: ReactNode }) {
  return <span className="orb-words"><span data-gone={now ? '' : undefined}>{children}</span>{now && <span>{now}</span>}</span>
}

// The two belong together, and people look for them in one place.
export { Receipt } from './Receipt'
