'use client'
import { NumberInput, NumberInputControl, NumberInputDecrement, NumberInputGroup, NumberInputIncrement } from '@ui-sdk/react/number-input'
import { Radio, RadioGroup, RadioIndicator } from '@ui-sdk/react/radio'
import { Switch, SwitchThumb } from '@ui-sdk/react/switch'
import { type ReactNode, useState } from 'react'
import { formatMoney, type Intent } from '../core/intent'
import { ActionBar } from '../react/ActionBar'
import { ReceiptCard } from '../react/ReceiptCard'
import { type Complete, useJourney } from '../react/use-journey'

export type Plan = { id: string; name: string; about: string; price: number }
export type Settings = { plan: string; seats: number; news: boolean }

export type AccountProps = {
  plans: Plan[]
  currency: string
  saved: Settings
  maxSeats: number
  onComplete: Complete
  /** Closing an account is for the person only. An agent cannot see this control. */
  onClose: () => Promise<void>
  picture?: ReactNode
}

export function Account({ plans, currency, saved: initial, maxSeats, onComplete, onClose, picture }: AccountProps) {
  const [saved, setSaved] = useState(initial)
  const [draft, setDraft] = useState(initial)
  const [closed, setClosed] = useState(false)
  const find = (id: string) => plans.find((p) => p.id === id) ?? { id, name: id, about: '', price: 0 }
  const plan = find(draft.plan)
  const lines = [
    ...(draft.plan !== saved.plan ? [{ label: 'Plan', value: `${find(saved.plan).name} to ${plan.name}` }] : []),
    ...(draft.seats !== saved.seats ? [{ label: 'Seats', value: `${saved.seats} to ${draft.seats}` }] : []),
    ...(draft.news !== saved.news ? [{ label: 'Product news', value: draft.news ? 'On' : 'Off' }] : []),
  ]
  const changed = lines.length > 0
  const intent: Intent = {
    journey: 'account',
    action: 'Save changes',
    lines: changed ? lines : [{ label: 'Changes', value: 'None' }],
    total: { amount: plan.price * draft.seats, currency, per: 'month' },
    data: { ...draft },
  }
  const complete: Complete = async (agreed, decision) => {
    const result = await onComplete(agreed, decision)
    setSaved({ plan: String(agreed.data.plan), seats: Number(agreed.data.seats), news: agreed.data.news === true })
    return result
  }
  const journey = useJourney(intent, complete, changed)

  if (closed) {
    return (
      <section className="ar" aria-label="Your account">
        <div className="ar-panel"><header role="status"><h1>Your account is closed</h1><p>Your projects were deleted and you will not be charged again.</p></header></div>
      </section>
    )
  }

  return (
    <section className="ar" aria-label="Your account">
      {picture ? <div className="ar-stage">{picture}</div> : null}
      <div className="ar-panel">
        {journey.receipt ? (
          <ReceiptCard receipt={journey.receipt} title="Changes saved" again="Back to your account" onAgain={journey.reset} />
        ) : (
          <>
            <header><h1>Your plan</h1><p>Change it at any time. Prices are per seat.</p></header>
            <RadioGroup className="ar-plans" aria-label="Plan" value={draft.plan} onValueChange={(v) => v && setDraft((d) => ({ ...d, plan: v }))}>
              {plans.map((p) => (
                <label key={p.id}>
                  <Radio value={p.id} aria-label={p.name}><RadioIndicator /></Radio>
                  <span><b>{p.name}</b><small>{p.about}</small></span>
                  <span className="ar-price">{formatMoney({ amount: p.price, currency })}</span>
                </label>
              ))}
            </RadioGroup>
            <div className="ar-row">
              <span>Seats</span>
              <NumberInput value={draft.seats} min={1} max={maxSeats} onValueChange={(v) => setDraft((d) => ({ ...d, seats: v ?? 1 }))}>
                <NumberInputGroup className="ar-stepper">
                  <NumberInputDecrement aria-label="One fewer">−</NumberInputDecrement>
                  <NumberInputControl aria-label="Seats" />
                  <NumberInputIncrement aria-label="One more">+</NumberInputIncrement>
                </NumberInputGroup>
              </NumberInput>
            </div>
            <div className="ar-row">
              <span>Email me product news</span>
              <Switch className="ar-switch" aria-label="Product news" checked={draft.news} onCheckedChange={(v) => setDraft((d) => ({ ...d, news: v }))}><SwitchThumb /></Switch>
            </div>
            <ActionBar journey={journey} intent={intent} ask="save these changes" ready={changed} blocked="No changes to save." />
            <CloseAccount onClose={onClose} onClosed={() => setClosed(true)} />
          </>
        )}
      </div>
    </section>
  )
}

function CloseAccount({ onClose, onClosed }: { onClose: () => Promise<void>; onClosed: () => void }) {
  const [step, setStep] = useState<'idle' | 'sure' | 'closing' | 'failed'>('idle')
  const close = async (trusted: boolean) => {
    if (!trusted || step === 'closing') return
    setStep('closing')
    try {
      await onClose()
      onClosed()
    } catch {
      setStep('failed')
    }
  }
  return (
    <div className="ar-danger" data-agent-hidden>
      {step === 'idle' ? (
        <button type="button" className="ar-link" onClick={(e) => e.nativeEvent.isTrusted && setStep('sure')}>Close account</button>
      ) : (
        <>
          <p>{step === 'failed' ? 'That did not work, and your account is still open.' : 'This deletes your projects. It cannot be undone.'}</p>
          <div className="ar-answers">
            <button type="button" className="ar-yes" aria-disabled={step === 'closing'} onClick={(e) => close(e.nativeEvent.isTrusted)}>Close my account</button>
            <button type="button" className="ar-no" onClick={() => setStep('idle')}>Keep it</button>
          </div>
        </>
      )}
    </div>
  )
}
