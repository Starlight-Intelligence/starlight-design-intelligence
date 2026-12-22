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
  return (
    <div id="name" className="orb-name" style={{ '--letters': Math.max(4, shown.length) } as CSSProperties}>
      <Crossing as="p" behind="Meet" front={shown} film="/orbital/film/orbit">
        <h2 className="orb-head">Put your name on it</h2>
        <Field className="orb-field">
          <FieldLabel>What is your company called?</FieldLabel>
          <Input className="orb-input" maxLength={24} autoComplete="organization" spellCheck={false} value={name} onValueChange={(next: string) => setName(next)} />
          <FieldDescription>It stays in your browser.</FieldDescription>
        </Field>
        <ButtonLink href="/docs/">Start with the docs</ButtonLink>
      </Crossing>
    </div>
  )
}
