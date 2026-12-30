'use client'

import { Textarea } from '@ui-sdk/react/textarea'
import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { RECORD, RULE, SIGNERS, signOff, WORDS } from '../content/signoff'
import { Approval, Receipt } from '../kit/ax/Approval'
import { fingerprint, openRequest, version, type Ended, type Receipt as Proof } from '../kit/ax/contracts'
import { changes, whatChanged } from '../kit/ax/Letter'
import { useHandOver } from '../kit/ax/outcome'
import { still } from '../kit/ax/scripted'
import { Button } from '../kit/ui/Button'

type Yes = { body: string; receipt: Proof; ended?: Ended }

/** The promise of the approval, in the visitor's own hands: read, say yes, change one word, and the yes ends. */
export function Seal({ first }: { /** The fingerprint of the text as it arrives, so the page never has to wait for it. */ first: string }) {
  const id = useId()
  const [body, setBody] = useState(RULE)
  const [made, setMade] = useState({ body: RULE, print: first })
  const [given, setGiven] = useState<Yes[]>([])
  const [view, setView] = useState<'ask' | 'given' | 'no'>('ask')
  const [said, say] = useState('')

  useEffect(() => {
    let gone = false
    void fingerprint(signOff(body)).then((print) => { if (!gone && print) setMade({ body, print }) })
    return () => { gone = true }
  }, [body])
  // A fingerprint that is still being made belongs to the words before these.
  const print = made.body === body ? made.print : ''

  const counts = given.find((y) => y.body === body)
  const shown = counts ?? (view === 'given' ? given.at(-1) : undefined)
  const kept = given.filter((y) => y !== shown)
  const base = shown?.body ?? RULE

  const change = (text: string) => {
    const at = new Date().toISOString()
    const back = given.find((y) => y.body === text)
    const now = given.map((y) => (y.body === text ? { ...y, ended: undefined } : { ...y, ended: { at: y.ended?.at ?? at, what: whatChanged(y.body, text) } }))
    setGiven(now)
    setBody(text)
    if (back) setView('given')
    else if (view === 'no') setView('ask')
    say(back ? 'Your yes counts again. The words you read are back.' : counts ? `Your yes no longer counts. ${whatChanged(counts.body, text)}` : '')
  }
  const other = base.includes(WORDS.from) ? [WORDS.from, WORDS.to] as const : base.includes(WORDS.to) ? [WORDS.to, WORDS.from] as const : null
  const swap = body !== base
    ? { say: other && body === base.replace(other[0], other[1]) ? `Put “${other[0]}” back` : 'Put the old words back', text: base }
    : other ? { say: `Change “${other[0]}” to “${other[1]}”`, text: base.replace(other[0], other[1]) } : { say: 'Start with the first text', text: RULE }

  const runtime = useMemo(() => ({
    ...still([
      { type: 'begin', question: 'Does this version count?' },
      { type: 'ask', request: { id: 'sign-off', by: 'kit', intent: signOff(body), print, why: '', ifNot: '', undo: '', yes: `Sign off ${version(print)}`, state: 'open' } },
    ], SIGNERS, 0),
    decide: (_: string, seen: string, decision: 'approved' | 'declined') => {
      if (decision === 'declined') { setView('no'); return }
      const at = new Date().toISOString()
      const proof = { intent: signOff(body), by: 'person' as const, approvedAt: at, completedAt: at, reference: `${version(seen)}-${given.length + 1}` }
      setGiven([...given, { body, receipt: { ...proof, fingerprint: null } }])
      setView('given')
      say('')
    },
  }), [body, print, given])
  const run = runtime.get()

  return (
    <div className="orb-seal">
      <div className="orb-seal-text">
        <div className="orb-seal-head">
          <label htmlFor={`${id}text`}>The text. You can edit it</label>
          <span>Version <code>{version(print) || 'on its way'}</code></span>
        </div>
        {/* A text field cannot mark a word, so the same words lie behind it and carry the mark. */}
        <div className="orb-seal-page">
          <div aria-hidden="true">{body === base ? mark(body, other?.[0]) : changes(base, body).map((c, i) => (c.fresh && c.text.trim() ? fresh(c.text, i) : c.text))}{'\u200b'}</div>
          <Textarea id={`${id}text`} rows={1} spellCheck={false} value={body} onValueChange={(text: string) => change(text)} />
        </div>
        <Button className="orb-seal-swap" tone={counts ? 'action' : 'line'} size="small" onClick={() => change(swap.text)}>{swap.say}</Button>
      </div>
      <p className="orb-hidden" role="status">{said}</p>
      {shown
        ? (
          <Receipt key={shown.receipt.reference} short receipt={shown.receipt} ended={shown.ended && { ...shown.ended, now: print || undefined }}>
            {shown.ended ? (
              <>
                <p className="orb-note orb-seal-record">It happened here on 24 December 2026. An AI reviewer <a href={RECORD.signed.href}>signed off {RECORD.signed.version}</a> at 03:10 UTC. <a href={RECORD.next.href}>Version {RECORD.next.version}</a> came at 14:14 UTC, and that sign-off no longer counted.</p>
                <Button tone="line" onClick={() => setView('ask')}>Ask me about the new version</Button>
              </>
            ) : <p className="orb-seal-next">Now change one word of the text.</p>}
          </Receipt>
        )
        : view === 'no'
          ? <Declined onBack={() => setView('ask')} />
          : <Approval request={openRequest(run)!} run={run} runtime={runtime} />}
      {kept.map((y) => <Receipt key={y.receipt.reference} folded short receipt={y.receipt} ended={y.ended && { ...y.ended, now: print || undefined }} />)}
      <p className="orb-note orb-seal-true">You are trying the part, and nothing is sent. An AI reviewer gave the real sign-off on <a href={RECORD.pull}>pull request 183</a>.</p>
    </div>
  )
}

/** Marks the word and leaves the comma behind it alone. */
const fresh = (text: string, key: number) => {
  const [, word, rest] = /^(.*?)([\s.,;:!?]*)$/s.exec(text)!
  return <span key={key}><ins>{word}</ins>{rest}</span>
}

const mark = (text: string, word?: string) => {
  const at = word ? text.indexOf(word) : -1
  return at < 0 ? text : <>{text.slice(0, at)}<mark>{word}</mark>{text.slice(at + word!.length)}</>
}

function Declined({ onBack }: { onBack: () => void }) {
  const box = useRef<HTMLElement>(null)
  useHandOver(box)
  return (
    <section ref={box} className="orb-approval" data-outcome="" tabIndex={-1} aria-label="You said not now">
      <h3 className="orb-title">You said not now</h3>
      <p className="orb-approval-why">Nobody signed off this version. The text is still here.</p>
      <div className="orb-approval-act"><Button tone="line" onClick={onBack}>Show it to me again</Button></div>
    </section>
  )
}
