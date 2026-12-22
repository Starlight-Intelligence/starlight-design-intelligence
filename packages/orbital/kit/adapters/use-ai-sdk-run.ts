'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { emptyRun, fingerprint, reduce, type Run, type RunEvent, type Runtime } from '../ax/contracts'
import { events, isTool, type Chat, type Options } from './ai-sdk'

/** Put the result of `useChat()` in, and draw the run with the parts of the kit. */
export function useAiSdkRun(chat: Chat, options: Options): { run: Run; runtime: Runtime } {
  const [prints, setPrints] = useState<Record<string, string>>({})
  const [own, setOwn] = useState<RunEvent[]>([])
  const run = useMemo(
    () => [...events(chat, options, prints), ...own].reduce(reduce, emptyRun('chat', options.parties, options.limit, options.currency)),
    [chat.messages, chat.status, options, prints, own],
  )

  useEffect(() => {
    let gone = false
    for (const part of chat.messages.flatMap((m) => m.parts)) {
      if (!isTool(part) || !part.approval || prints[part.approval.id]) continue
      const asked = options.tools[part.type.slice(5)]?.ask?.((part.input ?? {}) as never)
      const { id } = part.approval
      if (asked) void fingerprint(asked.intent).then((print) => { if (!gone && print) setPrints((p) => ({ ...p, [id]: print })) })
    }
    return () => { gone = true }
  }, [chat.messages, options, prints])

  const now = useRef(run)
  now.current = run
  // Two quick presses arrive before the chat has redrawn. Only the first one counts.
  const answered = useRef(new Set<string>())
  const runtime = useMemo<Runtime>(() => ({
    get: () => now.current,
    subscribe: () => () => {},
    begin: (question) => { setOwn([]); chat.sendMessage({ text: question }) },
    decide: (id, print, decision) => {
      const request = now.current.requests.find((r) => r.id === id)
      if (request?.state !== 'open' || request.print !== print || answered.current.has(id)) return
      answered.current.add(id)
      chat.addToolApprovalResponse({ id, approved: decision === 'approved' })
    },
    pause: () => { chat.stop() },
    stop: () => { chat.stop() },
    resume: () => { chat.sendMessage({ text: 'Please continue. Look up what has already happened before you repeat anything.' }) },
    setLimit: (amount) => setOwn((e) => [...e, { type: 'limit', amount }]),
    forget: (id) => setOwn((e) => [...e, { type: 'forget', id }]),
    edit: () => {},
  }), [chat])
  return { run, runtime }
}
