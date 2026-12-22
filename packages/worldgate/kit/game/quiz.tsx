'use client'
import { useState } from 'react'
import { Crest } from '../brand/crest'
import type { CrestSpec } from '../brand/crest-parts'
import { Sigil, type SigilName } from '../brand/sigil'

export type Faction = { id: string; name: string; creed: string; about: string; crest: CrestSpec }
export type Question = { ask: string; answers: { say: string; sigil: SigilName; to: string }[] }

/** A sorting quiz. The result is a page people share, so give each faction something to say. */
export function FactionQuiz({ questions, factions, title }: { questions: Question[]; factions: Faction[]; title: string }) {
  const [given, setGiven] = useState<string[]>([])
  const [note, setNote] = useState('')
  const q = questions[given.length]
  const tally = factions.map((f) => ({ f, n: given.filter((g) => g === f.id).length })).sort((a, b) => b.n - a.n || given.lastIndexOf(b.f.id) - given.lastIndexOf(a.f.id))
  const won = tally[0]!.f
  const share = async () => {
    const text = `${won.name}. ${won.creed}`
    try {
      if (navigator.share) await navigator.share({ text, url: location.href })
      else {
        await navigator.clipboard.writeText(`${text} ${location.href}`)
        setNote('Copied. Paste it anywhere.')
      }
    } catch {
      setNote('Nothing was shared.')
    }
  }
  return (
    <section className="wg-quiz" aria-label={title}>
      {q ? (
        <fieldset key={q.ask}>
          <legend>{q.ask}</legend>
          <p className="wg-note">Question {given.length + 1} of {questions.length}</p>
          <div className="wg-quiz-answers">
            {q.answers.map((a) => <button key={a.say} type="button" onClick={() => setGiven((g) => [...g, a.to])}><Sigil name={a.sigil} /><span>{a.say}</span></button>)}
          </div>
          {given.length > 0 && <button type="button" className="wg-link" onClick={() => setGiven((g) => g.slice(0, -1))}>Go back one question</button>}
        </fieldset>
      ) : (
        <div className="wg-quiz-result" role="status">
          <Crest name={won.name} spec={won.crest} material="crystal" />
          <div>
            <p>You belong with</p>
            <h3>{won.name}</h3>
            <p className="wg-creed">{won.creed}</p>
            <p>{won.about}</p>
            <div className="wg-actions">
              <button type="button" className="wg-button" onClick={() => void share()}>Share this</button>
              <button type="button" className="wg-button" data-kind="quiet" onClick={() => { setGiven([]); setNote('') }}>Start again</button>
            </div>
            {note ? <p className="wg-note">{note}</p> : null}
          </div>
        </div>
      )}
    </section>
  )
}
