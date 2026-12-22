'use client'
import { type FormEvent, useEffect, useRef, useState } from 'react'
import { useProgress } from './spoiler'

type Source = { id: string; name: string }

/**
 * Questions answered from your codex only. The reader's progress goes with the question and
 * the server removes later chapters before it looks for an answer.
 */
export function AskTheWorld({ endpoint, suggestions, onSource }: { endpoint: string; suggestions: string[]; onSource?: (id: string) => void }) {
  const { level, steps } = useProgress()
  const [question, setQuestion] = useState('')
  const [asked, setAsked] = useState('')
  const [at, setAt] = useState({ level, turn: 0 })
  const [answer, setAnswer] = useState('')
  const [sources, setSources] = useState<Source[]>([])
  const [state, setState] = useState<'idle' | 'reading' | 'done' | 'failed'>('idle')
  const abort = useRef<AbortController | null>(null)
  const box = useRef<HTMLDivElement>(null)
  const field = useRef<HTMLInputElement>(null)

  const clear = () => {
    abort.current?.abort()
    abort.current = null
    setAnswer('')
    setSources([])
    setAsked('')
    setState('idle')
  }
  // An answer belongs to the step it was asked at. It hides at any other step and returns with it.
  useEffect(() => () => { if (abort.current) clear() }, [level])
  useEffect(() => { if (at.turn) box.current?.focus() }, [at.turn])
  const open = state !== 'idle' && at.level === level

  const ask = async (q: string) => {
    const text = q.trim()
    if (!text) return
    abort.current?.abort()
    const control = new AbortController()
    abort.current = control
    setAsked(text)
    setAt((a) => ({ level, turn: a.turn + 1 }))
    setQuestion('')
    setAnswer('')
    setSources([])
    setState('reading')
    try {
      const res = await fetch(endpoint, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ question: text, level }), signal: control.signal })
      if (!res.ok || !res.body) throw new Error('failed')
      if (control.signal.aborted) return
      setSources(JSON.parse(decodeURIComponent(res.headers.get('x-sources') ?? '%5B%5D')) as Source[])
      const reader = res.body.pipeThrough(new TextDecoderStream()).getReader()
      for (;;) {
        const { done, value } = await reader.read()
        if (control.signal.aborted) return
        if (done) break
        setAnswer((a) => a + value)
      }
      abort.current = null
      setState('done')
    } catch {
      if (control.signal.aborted) return
      abort.current = null
      setState('failed')
    }
  }
  const submit = (e: FormEvent) => {
    e.preventDefault()
    void ask(question)
  }
  return (
    <section className="wg-ask" aria-label="Ask about this world">
      <form onSubmit={submit}>
        <label className="wg-field"><span>Ask about this world</span><input ref={field} value={question} maxLength={240} onChange={(e) => setQuestion(e.target.value)} /></label>
        <button type="submit" className="wg-button">Ask</button>
      </form>
      {!open ? (
        <ul className="wg-suggest">{suggestions.map((s) => <li key={s}><button type="button" onClick={() => void ask(s)}>{s}</button></li>)}</ul>
      ) : (
        <div className="wg-answer" ref={box} tabIndex={-1} aria-live="polite" aria-busy={state === 'reading'}>
          <p className="wg-asked">{asked}</p>
          {state === 'failed' ? <p>The answer did not arrive. Ask again in a moment.</p> : <p>{answer || 'Reading the codex'}</p>}
          {sources.length > 0 && (
            <p className="wg-see">From {sources.map((s, i) => (
              <span key={s.id}>{i ? ', ' : ''}{onSource ? <button type="button" className="wg-link" onClick={() => onSource(s.id)}>{s.name}</button> : s.name}</span>
            ))}</p>
          )}
          <button type="button" className="wg-link" onClick={() => { clear(); field.current?.focus() }}>Ask something else</button>
        </div>
      )}
      <p className="wg-note">Answers stop at “{steps[level]}”, so nothing later is given away.</p>
    </section>
  )
}
