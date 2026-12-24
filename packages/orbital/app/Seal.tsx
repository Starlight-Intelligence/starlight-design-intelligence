'use client'

import { Field, FieldDescription, FieldLabel } from '@ui-sdk/react/field'
import { Textarea } from '@ui-sdk/react/textarea'
import { useEffect, useMemo, useState } from 'react'
import { Approval } from '../kit/ax/Approval'
import { fingerprint, openRequest, type Intent, type Party } from '../kit/ax/contracts'
import { changes } from '../kit/ax/Letter'
import { still } from '../kit/ax/scripted'
import { Orbit } from '../kit/identity/Orbit'
import { Button } from '../kit/ui/Button'

const FIRST = `Dear Ms de Vries,

We accept your offer of €48,000 for the east unit. We will pay on 31 January 2027, once the roof has been inspected.

Mara Elzinga`
const PARTIES: Party[] = [{ id: 'writer', name: 'Writer', does: 'Prepares letters', kind: 'agent' }]
const letter = (body: string): Intent => ({ journey: 'letters', action: 'Send this letter', lines: [{ label: 'To', value: 'Ms J. de Vries' }, { label: 'How', value: 'By email, today' }], data: { to: 'j.devries@example.com', body } })

/** The promise of the approval, in the reader's own hands: say yes, change a word, and your yes is gone. */
export function Seal() {
  const [body, setBody] = useState(FIRST)
  const [print, setPrint] = useState('')
  const [yes, setYes] = useState<{ print: string; body: string }>()
  const [no, setNo] = useState(false)

  useEffect(() => {
    let gone = false
    void fingerprint(letter(body)).then((p) => { if (!gone && p) setPrint(p) })
    return () => { gone = true }
  }, [body])

  const runtime = useMemo(() => still([
    { type: 'begin', question: 'Do we take the east unit?' },
    { type: 'ask', request: { id: 'send', by: 'writer', intent: letter(body), print, why: 'The offer ends tomorrow at noon.', ifNot: 'Nothing is sent and the letter stays here.', undo: 'A letter that has gone out cannot be called back.', yes: 'Approve this letter', state: 'open' } },
  ], PARTIES, 5), [body, print])
  const run = runtime.get()
  const holds = yes?.print === print

  return (
    <div className="orb-seal">
      <Field className="orb-seal-text">
        <FieldLabel>The letter. You can change it</FieldLabel>
        <Textarea className="orb-letter-body" rows={7} spellCheck={false} value={body} onValueChange={(text: string) => { setBody(text); setNo(false) }} />
        <FieldDescription>Fingerprint of the letter as it stands: <code>{print.slice(0, 16) || 'working it out'}</code></FieldDescription>
      </Field>
      {!yes
        ? <Approval request={openRequest(run)!} run={run} runtime={{ ...runtime, decide: (_, seen, said) => { if (said === 'approved') setYes({ print: seen, body }); else setNo(true) } }} />
        : (
          <section className="orb-approval orb-seal-state" data-holds={holds || undefined} role="status">
            <Orbit state={holds ? 'verified' : 'needs-you'} size={88} label="" />
            <div>
              <h3 className="orb-title">{holds ? 'Your yes holds, for this text' : 'You did not say yes to this text'}</h3>
              <p className="orb-text">
                {holds
                  ? 'Now change a word in the letter, or the amount.'
                  : <>New since your yes: {changes(yes.body, body).filter((c) => c.fresh && c.text.trim()).map((c) => c.text.trim()).slice(0, 4).map((text, i) => <span key={i}>{i > 0 && ', '}<ins>{text}</ins></span>)}{changes(yes.body, body).some((c) => c.fresh && c.text.trim()) ? '.' : 'something was taken out.'} It has to ask you again.</>}
              </p>
            </div>
            {!holds && (
              <div className="orb-approval-act">
                <Button tone="line" onClick={() => setBody(yes.body)}>Put the old words back</Button>
                <Button onClick={() => setYes(undefined)}>Read it again</Button>
              </div>
            )}
          </section>
        )}
      <p className="orb-note" role="status">{no ? 'You said not now. Nothing was sent, and the letter is still here.' : 'This runs in your browser and sends nothing. On a real desk your server makes the same sum before it acts.'}</p>
    </div>
  )
}
