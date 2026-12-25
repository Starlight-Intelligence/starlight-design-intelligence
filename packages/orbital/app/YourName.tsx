'use client'

import { Field, FieldDescription, FieldLabel } from '@ui-sdk/react/field'
import { Input } from '@ui-sdk/react/input'
import { useState, type CSSProperties } from 'react'
import { Crossing } from '../kit/site/Crossing'
import { ButtonLink } from '../kit/ui/Button'

/** The last screen belongs to the visitor: the first screen of their own site, with their own name in the glass. */
export function YourName() {
  const [name, setName] = useState('')
  const shown = name.trim() || 'your name'
  // The docs fill it in for you. It goes no further than this window.
  const keep = (next: string) => { setName(next); try { sessionStorage.setItem('orbital-name', next.trim()) } catch { /* a private window may refuse */ } }
  return (
    <div id="name" className="orb-name" style={{ '--letters': Math.max(4, shown.length) } as CSSProperties}>
      <Crossing as="p" behind="Meet" front={shown} film="/orbital/film/orbit">
        <div className="orb-name-ask">
          <h2 className="orb-head">See it with your name</h2>
          <Field className="orb-field">
            <FieldLabel>What is your company called?</FieldLabel>
            <Input className="orb-input" maxLength={24} autoComplete="organization" spellCheck={false} value={name} onValueChange={keep} />
            <FieldDescription>It stays in your browser.</FieldDescription>
          </Field>
        </div>
        <ButtonLink href="/docs/yours/">Make it yours</ButtonLink>
      </Crossing>
    </div>
  )
}
