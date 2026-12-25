'use client'

import { useEffect, useId, useRef, useState } from 'react'
import { Button } from '../ui/Button'
import { useArmed } from './armed'
import { canonical, type Party } from './contracts'

export type Baton = {
  from: Party
  to: Party
  /** Why it changes hands now. */
  because: string
  done: string[]
  open: string[]
  /** What nobody has checked. An empty list is said out loud, too. */
  unsure: string[]
  /** What the next one may open or do. It never gets more than the one before had. */
  gets: string[]
}

type Props = {
  baton: Baton
  /** Only for a person who receives the work. Agents take it by themselves, and this shows that they did. */
  onTake?: () => void
  onReturn?: (missing: string) => void
}

const Side = ({ party, says }: { party: Party; says: string }) => (
  <div data-kind={party.kind}><p className="orb-note">{says}</p><p className="orb-handoff-name">{party.name}</p><p className="orb-note">{party.kind === 'person' ? 'A person' : party.does}</p></div>
)
const List = ({ title, items, none }: { title: string; items: string[]; none: string }) => (
  <div><dt>{title}</dt><dd>{items.length ? <ul>{items.map((i) => <li key={i}>{i}</li>)}</ul> : none}</dd></div>
)

/** Work changes hands. What is done, what is open and what nobody checked goes with it, so nothing has to be guessed. */
export function Handoff(props: Props) {
  // Taking one thing over says nothing about the next.
  return <Sheet key={canonical(props.baton)} {...props} />
}

function Sheet({ baton, onTake, onReturn }: Props) {
  const id = useId()
  const { from, to, because, done, open, unsure, gets } = baton
  const [state, setState] = useState<'offered' | 'asking' | 'taken' | 'returned'>('offered')
  const armed = useArmed('')
  const said = useRef<HTMLParagraphElement>(null)
  useEffect(() => { if (state === 'taken' || state === 'returned') said.current?.focus() }, [state])
  const [missing, setMissing] = useState('')
  const mine = to.kind === 'person' && !!onTake
  return (
    <section className="orb-handoff" data-state={mine ? state : 'taken'} aria-labelledby={`${id}t`}>
      <h3 className="orb-hidden" id={`${id}t`}>{from.name} hands over to {to.name}</h3>
      <div className="orb-handoff-sides">
        <Side party={from} says="From" />
        <svg viewBox="0 0 64 24" aria-hidden="true"><path d="M2 12c12-13 48-13 60 0" /><circle cx={mine && state !== 'taken' ? 32 : 60} cy={mine && state !== 'taken' ? 2.6 : 11} r="4.5" /></svg>
        <Side party={to} says={mine && state !== 'taken' ? 'Waiting for' : 'Now with'} />
      </div>
      <p className="orb-text">{because}</p>
      <dl className="orb-lines">
        <List title="Done" items={done} none="Nothing yet" />
        <List title="Still open" items={open} none="Nothing is left open" />
        <List title="Not checked" items={unsure} none="Everything here was checked by someone else" />
        <List title={to.kind === 'person' ? 'You receive' : 'It may use'} items={gets} none="Nothing new" />
      </dl>
      {mine && state === 'offered' && (
        <div className="orb-approval-act">
          {onReturn && <Button tone="line" onClick={() => setState('asking')}>Something is missing</Button>}
          <Button disabled={!armed} focusableWhenDisabled data-agent-confirm={`Take over from ${from.name}`} onClick={(press) => { if (press.nativeEvent.isTrusted) { setState('taken'); onTake() } }}>Take it over</Button>
        </div>
      )}
      {state === 'asking' && (
        <form className="orb-why" onSubmit={(e) => { e.preventDefault(); if (missing.trim()) { setState('returned'); onReturn?.(missing.trim()) } }}>
          <div className="orb-field"><label htmlFor={`${id}m`}>What do you still need?</label><input id={`${id}m`} autoFocus maxLength={240} value={missing} onChange={(e) => setMissing(e.target.value)} /></div>
          <div className="orb-approval-act"><Button type="button" tone="line" onClick={() => setState('offered')}>Back</Button><Button type="submit" disabled={!missing.trim()}>Send it back</Button></div>
        </form>
      )}
      <p className="orb-note" role="status" ref={said} tabIndex={-1}>
        {mine && state === 'taken' && `It is yours now. ${from.name} has stopped.`}
        {state === 'returned' && `Back with ${from.name}: ${missing.trim()}`}
        {!mine && `${from.name} has stopped. ${to.name} goes on.`}
        {mine && (state === 'offered' || state === 'asking') && 'Nobody is working on it until you take it.'}
      </p>
    </section>
  )
}
