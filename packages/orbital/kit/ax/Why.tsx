'use client'

import { Field, FieldLabel } from '@ui-sdk/react/field'
import { Input } from '@ui-sdk/react/input'
import { useEffect, useRef, useState } from 'react'
import { Button } from '../ui/Button'

type Props = {
  /** What people most often want changed, in their words. */
  reasons: string[]
  onSay: (because?: string) => void
  onBack: () => void
}

/**
 * A no that helps. What should change is sent together with the no, so the next try is a better one.
 * It is optional: a person never has to explain a no to get it.
 */
export function Why({ reasons, onSay, onBack }: Props) {
  const [picked, setPicked] = useState<string[]>([])
  const [own, setOwn] = useState('')
  const first = useRef<HTMLHeadingElement>(null)
  useEffect(() => first.current?.focus(), [])
  const because = [...picked, own.trim()].filter(Boolean).join('. ')
  return (
    <form className="orb-why" onSubmit={(event) => { event.preventDefault(); onSay(because || undefined) }}>
      <h4 ref={first} tabIndex={-1}>What should change?</h4>
      <p className="orb-note">Nothing happens while you think. You can also say no without a reason.</p>
      <div className="orb-chips" role="group" aria-label="Reasons">
        {reasons.map((r) => (
          <button key={r} type="button" className="orb-chip" aria-pressed={picked.includes(r)} onClick={() => setPicked((now) => (now.includes(r) ? now.filter((x) => x !== r) : [...now, r]))}>{r}</button>
        ))}
      </div>
      <Field className="orb-field">
        <FieldLabel>In your own words</FieldLabel>
        <Input maxLength={240} value={own} onValueChange={(value: string) => setOwn(value)} />
      </Field>
      <div className="orb-approval-act">
        <Button type="button" tone="line" onClick={onBack}>Back</Button>
        <Button type="submit">{because ? 'Say no, and why' : 'Say no'}</Button>
      </div>
    </form>
  )
}
