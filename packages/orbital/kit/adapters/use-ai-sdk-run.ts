'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { canonical, emptyRun, fingerprint, ranOut, reduce, type Run, type RunEvent, type Runtime } from '../ax/contracts'
import { events, isTool, type Chat, type Options } from './ai-sdk'

/** Put the result of `useChat()` in, and draw the run with the parts of the kit. */
export function useAiSdkRun(chat: Chat, options: Options): { run: Run; runtime: Runtime } {
  const [prints, setPrints] = useState<Record<string, string>>({})
  const [untils, setUntils] = useState<Record<string, string>>({})
  const [own, setOwn] = useState<RunEvent[]>([])
  // The chat has one word, ready, for an answer that is finished and for one that was stopped. So remember who stopped it.
  const [held, setHeld] = useState<'paused' | 'stopped' | null>(null)
  // Right after an answer the chat is still "ready" while that answer is on its way. That moment is not a dropped connection.
  const [sent, setSent] = useState(false)
  const live = chat.status === 'submitted' || chat.status === 'streaming'
  useEffect(() => {
    if (!sent) return
    if (live) { setSent(false); return }
    const timer = setTimeout(() => setSent(false), 3000)
    return () => clearTimeout(timer)
  }, [sent, live])
  const status = sent && chat.status === 'ready' ? 'submitted' : chat.status
  const run = useMemo(() => {
    const now = [...events({ messages: chat.messages, status }, options, prints, untils), ...own].reduce(reduce, emptyRun('chat', options.parties, options.limit, options.currency))
    if (!held || now.state === 'working' || now.state === 'needs-you') return now
    return reduce(now, { type: 'state', state: held, halt: { cause: 'person', reason: held === 'paused' ? 'Paused by you' : 'Stopped by you', kept: 'Everything on this page is kept', notDone: 'Nothing new was started', unknown: now.halt?.unknown } })
  }, [chat.messages, status, options, prints, untils, own, held])

  useEffect(() => {
    let gone = false
    for (const part of chat.messages.flatMap((m) => m.parts)) {
      if (!isTool(part) || !part.approval || part.state === 'input-streaming') continue
      const asked = options.tools[part.type.slice(5)]?.ask?.((part.input ?? {}) as never)
      const intent = asked?.intent
      const { id } = part.approval
      if (asked?.until && !untils[id]) setUntils((u) => (u[id] ? u : { ...u, [id]: asked.until! }))
      const content = intent && canonical(intent)
      if (!content || prints[content]) continue
      void fingerprint(intent).then((print) => { if (!gone && print) setPrints((p) => ({ ...p, [content]: print })) })
    }
    return () => { gone = true }
  }, [chat.messages, options, prints, untils])

  const now = useRef(run)
  now.current = run
  const listeners = useRef(new Set<() => void>())
  useEffect(() => listeners.current.forEach((l) => l()), [run])
  // Two quick presses arrive before the chat has redrawn. Only the first one counts.
  const answered = useRef(new Set<string>())
  const runtime = useMemo<Runtime>(() => ({
    get: () => now.current,
    subscribe: (listener) => { listeners.current.add(listener); return () => { listeners.current.delete(listener) } },
    begin: (question) => { setOwn([]); setHeld(null); chat.sendMessage({ text: question }) },
    decide: (id, print, decision, because) => {
      const request = now.current.requests.find((r) => r.id === id)
      if (request?.state !== 'open' || request.print !== print || answered.current.has(id)) return
      if (decision === 'approved' && ranOut(request)) return
      answered.current.add(id)
      setSent(true)
      // The SDK shows the reason to the model only when it comes with the no.
      chat.addToolApprovalResponse({ id, approved: decision === 'approved', ...(decision === 'declined' && because ? { reason: because } : {}) })
    },
    pause: () => { setHeld('paused'); chat.stop() },
    stop: () => { setHeld('stopped'); chat.stop() },
    resume: () => { setHeld(null); chat.sendMessage({ text: 'Please continue. Look up what has already happened before you repeat anything.' }) },
    setLimit: (amount) => setOwn((e) => [...e, { type: 'limit', amount }]),
    forget: (id) => setOwn((e) => [...e, { type: 'forget', id }]),
    edit: () => {},
  }), [chat])
  return { run, runtime }
}
