'use client'
import { type FormEvent, useId, useState } from 'react'

export type Extra = { name: string; label: string; type?: 'text' | 'url' | 'select' | 'textarea'; options?: string[]; required?: boolean }

/**
 * One form for a newsletter, an advance-reader application or a playtest.
 * Without an `endpoint` it runs as a demo and says so.
 */
export function Signup({ title, promise, action, done, consent, extras = [], endpoint }: {
  title: string; promise: string; action: string; done: string; consent: string; extras?: Extra[]; endpoint?: string
}) {
  const id = useId()
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'failed'>('idle')
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const data = Object.fromEntries(new FormData(e.currentTarget))
    setState('sending')
    try {
      if (endpoint) {
        const res = await fetch(endpoint, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) })
        if (!res.ok) throw new Error('failed')
      }
      setState('done')
    } catch {
      setState('failed')
    }
  }
  if (state === 'done') {
    return (
      <div className="wg-signup" role="status">
        <h3>{endpoint ? done : 'The demo form works'}</h3>
        <p>{endpoint ? promise : 'Nothing was sent or saved. Connect your own mailing list to make it live.'}</p>
        <button type="button" className="wg-link" onClick={() => setState('idle')}>Back to the form</button>
      </div>
    )
  }
  return (
    <form className="wg-signup" onSubmit={(e) => void submit(e)}>
      <h3>{title}</h3>
      <p>{promise}</p>
      {endpoint ? null : <p className="wg-note">This is a demo form. Nothing you type here is sent.</p>}
      <label className="wg-field"><span>Email</span><input name="email" type="email" required autoComplete="email" inputMode="email" /></label>
      {extras.map((x) => (
        <label className="wg-field" key={x.name}><span>{x.label}</span>
          {x.type === 'select' ? <select name={x.name} required={x.required} defaultValue=""><option value="" disabled>Choose one</option>{x.options?.map((o) => <option key={o}>{o}</option>)}</select>
            : x.type === 'textarea' ? <textarea name={x.name} rows={3} required={x.required} maxLength={600} />
              : <input name={x.name} type={x.type ?? 'text'} required={x.required} maxLength={200} />}
        </label>
      ))}
      <label className="wg-check" htmlFor={`${id}-ok`}><input id={`${id}-ok`} name="consent" type="checkbox" required /><span>{consent}</span></label>
      <button type="submit" className="wg-button" disabled={state === 'sending'}>{state === 'sending' ? 'Sending' : action}</button>
      {state === 'failed' ? <p className="wg-error" role="alert">That did not go through. Check your connection and press “{action}” again.</p> : null}
    </form>
  )
}
