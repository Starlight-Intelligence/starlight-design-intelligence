'use client'

import { Checkbox, CheckboxIndicator } from '@ui-sdk/react/checkbox'
import { Field, FieldError, FieldLabel } from '@ui-sdk/react/field'
import { Input } from '@ui-sdk/react/input'
import { Radio, RadioGroup, RadioIndicator } from '@ui-sdk/react/radio'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Button } from '../ui/Button'
import { say } from './count'
import { PRICES, WHEN, type Answers, type Price, type When } from './list'

type Props = {
  productId: string
  product: string
  /** Your server, which passes the request to `join`. Without it the page says the list is not open, and asks for nothing. */
  endpoint?: string
  /** What the message will be about, and how often it comes. People agree to exactly this. */
  promise?: string
  /** Where people can read what you do with their address. */
  privacy?: { href: string; label: string }
  /** How people get off the list again, for example "Every email has a link to leave." Say it only when it is true. */
  leave?: string
  /** For a sample page: nothing is sent, and the page says so. */
  sample?: boolean
}

type Stage = 'email' | 'answers' | 'done'

/**
 * One field first. The address is stored before anything else is asked, so a person who stops there
 * has still joined. The price question comes second, because it is the one you will want to know.
 */
export function Waitlist({ productId, product, endpoint, promise = `One email when ${product} opens.`, privacy, leave, sample }: Props) {
  const [stage, setStage] = useState<Stage>('email')
  const [email, setEmail] = useState('')
  const [agreed, setAgreed] = useState(false)
  const [answers, setAnswers] = useState<Answers>({})
  const [busy, setBusy] = useState(false)
  const [wrong, setWrong] = useState('')
  const key = useRef<string | undefined>(undefined)
  const next = useRef<HTMLHeadingElement>(null)
  useEffect(() => { if (stage !== 'email') next.current?.focus() }, [stage])

  if (!endpoint && !sample) return <p className="orb-lead" role="note">The list for {product} is not open yet, so there is nothing to fill in.</p>

  const post = async (more: Answers) => {
    setBusy(true); setWrong('')
    try {
      if (!sample) {
        const answer = await fetch(endpoint!, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ productId, email, consent: true, source: location.pathname, key: key.current, ...more }) })
        const said = (await answer.json().catch(() => null)) as { error?: string; key?: string } | null
        if (!answer.ok) throw new Error(said?.error)
        key.current ??= said?.key
      }
      return true
    } catch (e) {
      if (stage === 'answers') { setWrong('You are still on the list. Your answers did not arrive, so send them again, or skip them.'); return false }
      setWrong((e instanceof Error && !(e instanceof TypeError) && e.message) || 'That did not work, and nothing was stored. Please try again.')
      return false
    } finally { setBusy(false) }
  }
  const join = async (event: FormEvent) => {
    event.preventDefault()
    if (!agreed) { setWrong('Tick the box, so we know that we may write to you.'); return }
    if (await post({})) { say('joined', productId); setStage('answers') }
  }
  const more = async (event: FormEvent) => {
    event.preventDefault()
    if (await post(answers)) { if (answers.priceBand) say('priced', productId); setStage('done') }
  }
  const trouble = <p className="orb-list-wrong" role="alert">{wrong}</p>
  const pick = <T extends string>(legend: string, options: readonly { value: T; label: string }[], value: T | undefined, set: (value: T) => void) => (
    <fieldset>
      <legend>{legend}</legend>
      <RadioGroup className="orb-picks" aria-label={legend} value={value ?? null} onValueChange={(v) => set(v as T)}>
        {options.map((o) => <label key={o.value} className="orb-pick"><Radio value={o.value} className="orb-radio"><RadioIndicator /></Radio>{o.label}</label>)}
      </RadioGroup>
    </fieldset>
  )

  if (stage === 'done') {
    return (
      <div className="orb-list" data-stage="done">
        <h3 className="orb-title" ref={next} tabIndex={-1}>Thank you. That helps</h3>
        <p className="orb-text">{promise} {sample && 'This is a sample, so nothing was sent and nothing was kept.'}</p>
      </div>
    )
  }
  if (stage === 'answers') {
    return (
      <form className="orb-list" data-stage="answers" onSubmit={more}>
        <header>
          <h3 className="orb-title" ref={next} tabIndex={-1}>You are on the list</h3>
          <p className="orb-text">{sample ? 'This is a sample, so nothing was kept. ' : ''}Two questions, if you have a moment. They decide what it costs and what comes first.</p>
        </header>
        {pick<Price>('What would you expect to pay for this, once?', PRICES, answers.priceBand, (priceBand) => setAnswers((a) => ({ ...a, priceBand })))}
        {pick<When>('When do you need it?', WHEN, answers.urgency, (urgency) => setAnswers((a) => ({ ...a, urgency })))}
        <Field className="orb-field"><FieldLabel>What are you building? <small>(optional)</small></FieldLabel><Input maxLength={400} value={answers.pain ?? ''} onValueChange={(pain: string) => setAnswers((a) => ({ ...a, pain }))} /></Field>
        {trouble}
        <div className="orb-row">
          <Button type="submit" disabled={busy}>{busy ? 'Sending' : 'Send my answers'}</Button>
          <Button type="button" tone="quiet" onClick={() => setStage('done')}>Skip</Button>
        </div>
      </form>
    )
  }
  return (
    <form className="orb-list" data-stage="email" onSubmit={join}>
      <Field className="orb-field" name="email">
        <FieldLabel>Your email</FieldLabel>
        <Input type="email" required maxLength={320} autoComplete="email" inputMode="email" value={email} onValueChange={(value: string) => setEmail(value)} />
        <FieldError />
      </Field>
      <label className="orb-tick">
        <Checkbox className="orb-check" checked={agreed} onCheckedChange={(on) => { setAgreed(on === true); setWrong('') }}><CheckboxIndicator aria-hidden="true" /></Checkbox>
        <span>You may write to me about {product}. <small>{promise}{leave && ` ${leave}`}{privacy && <> <a href={privacy.href}>{privacy.label}</a></>}</small></span>
      </label>
      {trouble}
      <Button type="submit" disabled={busy} data-agent-confirm={`Join the list for ${product}`}>{busy ? 'Sending' : 'Join the list'}</Button>
    </form>
  )
}
