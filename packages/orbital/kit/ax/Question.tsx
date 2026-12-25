'use client'

import { Field, FieldLabel } from '@ui-sdk/react/field'
import { Radio, RadioGroup, RadioIndicator } from '@ui-sdk/react/radio'
import { Textarea } from '@ui-sdk/react/textarea'
import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { Button } from '../ui/Button'
import { useArmed } from './armed'
import { canonical } from './contracts'

export type Option = { id: string; name: string; what: string }
/** `delegated` is a person saying "you decide". It is an answer. Silence never becomes one. */
export type Reply = { kind: 'chosen'; option: string } | { kind: 'written'; text: string } | { kind: 'delegated'; option: string }

type Props = {
  by: string
  ask: string
  /** Why it cannot go on by itself. */
  because: string
  options: Option[]
  /** What it would choose, and why. Shown as its opinion, and never chosen in advance. */
  prefers?: { option: string; why: string }
  onReply: (reply: Reply) => void
}

const OWN = '__own'

/** The agent does not know something only a person knows. It holds still, says what it would do, and waits. */
export function Question(props: Props) {
  // An answer belongs to the question it was given to. Another question starts empty.
  return <Sheet key={canonical([props.by, props.ask, props.because, props.options, props.prefers])} {...props} />
}

function Sheet({ by, ask, because, options, prefers, onReply }: Props) {
  const id = useId()
  const [picked, setPicked] = useState<string | null>(null)
  const [own, setOwn] = useState('')
  const [reply, setReply] = useState<Reply | null>(null)
  const armed = useArmed(ask)
  const answered = useRef<HTMLParagraphElement>(null)
  useEffect(() => { if (reply) answered.current?.focus() }, [reply])
  const name = (option: string) => options.find((o) => o.id === option)?.name ?? option
  const send = (r: Reply) => { setReply(r); onReply(r) }
  const answer = (event: FormEvent) => {
    event.preventDefault()
    if (!armed || !event.nativeEvent.isTrusted) return
    if (picked === OWN) { if (own.trim()) send({ kind: 'written', text: own.trim() }) } else if (picked) send({ kind: 'chosen', option: picked })
  }
  if (reply) {
    return (
      <section className="orb-question" data-answered="" aria-labelledby={`${id}q`}>
        <h3 id={`${id}q`} className="orb-note">{ask}</h3>
        <p className="orb-title" ref={answered} tabIndex={-1}>{reply.kind === 'written' ? reply.text : name(reply.option)}</p>
        <p className="orb-note">{reply.kind === 'delegated' ? `You let ${by} decide. That is written down as your answer.` : 'Your answer. The work goes on from here.'}</p>
      </section>
    )
  }
  const choice = (value: string, title: string, what: string, note?: string) => (
    <label key={value} className="orb-option">
      <Radio value={value} className="orb-radio" aria-describedby={`${id}${value}`}><RadioIndicator /></Radio>
      <span>{title}</span>
      <small id={`${id}${value}`}>{what}{note && <em>{note}</em>}</small>
    </label>
  )
  return (
    <form className="orb-question" onSubmit={answer} aria-labelledby={`${id}q`} aria-describedby={`${id}w`}>
      <header>
        <p className="orb-note">{by} is holding here</p>
        <h3 className="orb-title" id={`${id}q`}>{ask}</h3>
        <p className="orb-text" id={`${id}w`}>{because}</p>
      </header>
      <RadioGroup value={picked} onValueChange={(value) => setPicked(value)} aria-labelledby={`${id}q`}>
        {options.map((o) => choice(o.id, o.name, o.what, prefers?.option === o.id ? `${by} would pick this: ${prefers.why}` : undefined))}
        {choice(OWN, 'Something else', 'Say it in your own words.')}
      </RadioGroup>
      {picked === OWN && (
        <Field className="orb-field">
          <FieldLabel>Your answer</FieldLabel>
          <Textarea rows={2} maxLength={600} value={own} onValueChange={(value: string) => setOwn(value)} />
        </Field>
      )}
      <div className="orb-approval-act">
        {prefers && <Button type="button" tone="line" disabled={!armed} focusableWhenDisabled onClick={(press) => { if (press.nativeEvent.isTrusted) send({ kind: 'delegated', option: prefers.option }) }}>You decide</Button>}
        <Button type="submit" disabled={!armed || !picked || (picked === OWN && !own.trim())}>Answer</Button>
      </div>
      <p className="orb-note">Nothing goes on until you answer.</p>
    </form>
  )
}
