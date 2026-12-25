'use client'

import { Field, FieldLabel } from '@ui-sdk/react/field'
import { Input } from '@ui-sdk/react/input'
import { useState } from 'react'
import jobs from '../../kit/jobs.json'
import parts from '../../kit/parts.json'

type Part = (typeof parts)[number] & { job?: string }
/** People search for "tool call" or "human in the loop". Those words find the part, whatever it is called here. */
const ALSO: Record<string, string> = {
  approval: 'human in the loop hitl confirm confirmation permission consent audit log signature', why: 'deny reject feedback', permissions: 'autonomy policy grant allowlist revoke scope guardrail', steps: 'tool call tool use trace subagent reasoning', findings: 'citation source reference grounding rag', halted: 'error retry failure offline reconnect', 'run-head': 'status progress token usage budget spend', plan: 'todo task list planning', question: 'elicitation ask user input', handoff: 'escalation transfer human agent', letter: 'artifact canvas diff memory', 'run-list': 'queue inbox background', desk: 'dashboard chat workspace', runtime: 'mock test fixture storybook', 'ai-sdk': 'usechat streaming vercel', waitlist: 'signup sign-up email capture lead pricing', funnel: 'analytics tracking conversion', split: 'ab test experiment variant', questions: 'faq accordion', gate: 'hero scroll', masthead: 'nav navbar header footer menu', write: 'form contact', ask: 'prompt input composer',
}
const text = (p: Part) => `${p.title} ${p.plain} ${p.what} ${ALSO[p.name] ?? ''}`.toLowerCase()

export function Find() {
  const [asked, setAsked] = useState('')
  const words = asked.toLowerCase().split(/\s+/).filter(Boolean)
  const found = (parts as Part[]).filter((p) => words.every((w) => text(p).includes(w)))
  const row = (p: Part) => <li key={p.name}><a href={`/docs/${p.name}/`}>{p.plain}</a><span>{p.title}</span></li>
  return (
    <div className="orb-find">
      <Field className="orb-field"><FieldLabel>Search in your own words</FieldLabel><Input type="search" placeholder="tool call, citation, budget" value={asked} onValueChange={(v: string) => setAsked(v)} /></Field>
      <p className="orb-hidden" role="status">{words.length ? `${found.length} ${found.length === 1 ? 'part' : 'parts'} found` : ''}</p>
      {words.length
        ? found.length ? <ul>{found.map(row)}</ul> : <p className="orb-text">Nothing here does that. The kit has no charts, tables or text editors, and no sign-in or payment.</p>
        : <div className="orb-find-jobs">{jobs.map((j) => <div key={j.id}><h3>{j.need}</h3><ul>{(parts as Part[]).filter((p) => p.job === j.id).map(row)}</ul></div>)}</div>}
    </div>
  )
}
