'use client'

import { Field, FieldDescription, FieldError, FieldLabel } from '@ui-sdk/react/field'
import { Input } from '@ui-sdk/react/input'
import { Textarea } from '@ui-sdk/react/textarea'
import { useState, type FormEvent } from 'react'
import { Button } from '../ui/Button'

export type Ask = { name: string; label: string; hint?: string; type?: 'text' | 'email'; long?: boolean; optional?: boolean; autoComplete?: string }

type Props = {
  fields: Ask[]
  action: string
  /** What a person agrees to by pressing. Agents may fill in the form, the press stays with a person. */
  confirm: string
  /** Leave it out on a sample page: the form then says that nothing was sent. */
  onSend?: (values: Record<string, string>) => Promise<void>
}

export function Write({ fields, action, confirm, onSend }: Props) {
  const [state, setState] = useState<'open' | 'sending' | 'sent' | 'sample' | 'failed'>('open')
  const send = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!onSend) { setState('sample'); return }
    const values = Object.fromEntries([...new FormData(event.currentTarget)].map(([k, v]) => [k, String(v)]))
    setState('sending')
    try { await onSend(values); setState('sent') } catch { setState('failed') }
  }
  if (state === 'sent') return <p className="orb-title" role="status">It has arrived. A person will answer.</p>
  return (
    <form className="orb-write" onSubmit={send}>
      {fields.map((f) => (
        <Field key={f.name} name={f.name} className="orb-field">
          <FieldLabel>{f.label}{f.optional && <small> (optional)</small>}</FieldLabel>
          {f.long ? <Textarea rows={4} required={!f.optional} /> : <Input type={f.type ?? 'text'} required={!f.optional} autoComplete={f.autoComplete} />}
          {f.hint && <FieldDescription>{f.hint}</FieldDescription>}
          <FieldError />
        </Field>
      ))}
      <div className="orb-row">
        <Button type="submit" disabled={state === 'sending'} data-agent-confirm={confirm}>{state === 'sending' ? 'Sending' : action}</Button>
        <p className="orb-note" role="status">
          {state === 'sample' && 'This is a sample page, so nothing was sent and nothing was kept.'}
          {state === 'failed' && 'It did not go through. Your words are still here, so you can try again.'}
        </p>
      </div>
    </form>
  )
}
