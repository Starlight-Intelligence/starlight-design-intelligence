'use client'

import { Checkbox, CheckboxIndicator } from '@ui-sdk/react/checkbox'
import { Field, FieldDescription, FieldLabel } from '@ui-sdk/react/field'
import { Slider, SliderControl, SliderIndicator, SliderThumb, SliderTrack } from '@ui-sdk/react/slider'
import { Textarea } from '@ui-sdk/react/textarea'
import { useState, type FormEvent } from 'react'
import { Button } from '../ui/Button'
import { money, type Party } from './contracts'

type File = { id: string; name: string; note: string }
type Props = { question: string; files: File[]; parties: Party[]; limit: number; currency: string; note?: string; onStart: (ask: { question: string; files: string[]; limit: number }) => void }

/** A question, what may be opened for it, and what it may cost. Said before anything starts. */
export function Ask({ question, files, parties, limit: first, currency, note, onStart }: Props) {
  const [text, setText] = useState(question)
  const [open, setOpen] = useState(() => files.map((f) => f.id))
  const [limit, setLimit] = useState(first)
  const show = (amount: number) => money({ amount, currency })
  const estimate = parties.reduce((sum, p) => sum + (p.estimate ?? 0), 0)
  const start = (event: FormEvent) => { event.preventDefault(); if (text.trim() && open.length) onStart({ question: text.trim(), files: open, limit }) }
  return (
    <form className="orb-ask" onSubmit={start}>
      <Field className="orb-field" name="question">
        <FieldLabel>What do you want to know?</FieldLabel>
        <Textarea rows={3} value={text} onValueChange={(value: string) => setText(value)} required />
        {note && <FieldDescription>{note}</FieldDescription>}
      </Field>
      <fieldset>
        <legend>It may open</legend>
        <ul className="orb-ask-files">
          {files.map((f) => (
            <li key={f.id}>
              <label>
                <Checkbox className="orb-check" checked={open.includes(f.id)} onCheckedChange={(on) => setOpen((now) => (on === true ? [...now, f.id] : now.filter((x) => x !== f.id)))}>
                  <CheckboxIndicator aria-hidden="true" />
                </Checkbox>
                <span>{f.name}</span>
                <small className="orb-note">{f.note}</small>
              </label>
            </li>
          ))}
        </ul>
      </fieldset>
      <div className="orb-ask-cost">
        <p><span id="orb-limit">It may spend up to</span> <strong className="orb-figures">{show(limit)}</strong></p>
        <Slider value={limit} min={1} max={12} step={1} onValueChange={(value: number | number[]) => setLimit(Array.isArray(value) ? value[0]! : value)}>
          <SliderControl className="orb-slider">
            <SliderTrack className="orb-slider-track"><SliderIndicator className="orb-slider-fill" /><SliderThumb className="orb-slider-thumb" aria-labelledby="orb-limit" /></SliderTrack>
          </SliderControl>
        </Slider>
        <p className="orb-note orb-figures">
          Expected: {show(estimate)}. {limit < estimate ? 'It will stop and ask you when it gets there.' : parties.map((p) => `${p.name} ${show(p.estimate ?? 0)}`).join(', ') + '.'}
        </p>
      </div>
      <div className="orb-row">
        <Button type="submit" disabled={!text.trim() || !open.length}>Start</Button>
        <p className="orb-note">{open.length ? 'Nothing is sent, signed or paid without your yes.' : 'Choose at least one file it may open.'}</p>
      </div>
    </form>
  )
}
