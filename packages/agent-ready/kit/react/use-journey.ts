'use client'
import { type MouseEvent, useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'
import { Attempts, Refused, Unconfirmed, type Unanswered } from '../core/attempts'
import { ApprovalDesk } from '../core/desk'
import { canonical, type Intent } from '../core/intent'
import { makeReceipt, type Decision, type Receipt } from '../core/receipt'
import { getAgent, registerDesk } from './bridge'

/**
 * Your backend call. Use `idempotencyKey` so a retry cannot charge twice, and check the
 * price again on the server: the page is never the authority on what something costs.
 * Throw `Refused` when the server is sure that nothing went through. Any other error means
 * "we do not know", and the page keeps the id for the next try.
 */
export type Complete = (intent: Intent, decision: Decision & { idempotencyKey: string }) => Promise<{ reference: string; signed?: string; proof?: 'passkey' }>

export type Status = 'open' | 'sending' | 'done' | 'failed' | 'refused'

const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect
/** How long a receipt has to be on the screen before it counts as seen. */
const SEEN_MS = 2000
/** Said in this tab when a request is settled, because an older copy of the page may have done it. */
const SETTLED = 'agent-ready:settled'
const serverState = { waiting: null, last: null }

/**
 * `latestCounts` is for settings: each change that is sent replaces the ones before it, so an older one
 * without an answer is out of date, and the same choice later is a new request. Never use it for
 * orders. There an earlier one that went through still counts.
 */
export function useJourney(intent: Intent, onComplete: Complete, ready = true, { latestCounts = false } = {}) {
  const [desk] = useState(() => new ApprovalDesk())
  const [attempts] = useState(() => new Attempts(intent.journey, () => window.sessionStorage))
  const [unanswered, setUnanswered] = useState<Unanswered>(null)
  const [reason, setReason] = useState({ text: '', reload: true })
  const [status, setStatus] = useState<Status>('open')
  const [receipt, setReceipt] = useState<Receipt | null>(null)
  const state = useSyncExternalStore(desk.subscribe, desk.getState, () => serverState)
  // A request without an answer can always be sent again to check it, also when the item sold out since.
  const usable = ready || unanswered === 'this'
  const live = useRef({ intent, onComplete, usable })
  const sending = useRef(false)
  /** The id behind the receipt on the page, until the person has had time to see it. */
  const unseen = useRef<string | null>(null)

  useIsomorphicLayoutEffect(() => {
    live.current = { intent, onComplete, usable }
    desk.setIntent(intent)
  })
  useEffect(() => {
    getAgent()
    return registerDesk(intent.action, desk)
  }, [desk, intent.action])
  // An agent that waits for an answer must hear that the page is gone.
  useEffect(() => () => desk.leave(), [desk])

  /**
   * Forgets the id once the person saw the receipt. Somebody who left or reloaded before that did not
   * see it. Their id stays, so pressing again shows this order instead of making a second one.
   */
  const settle = useCallback((id: string) => {
    attempts.settle(id)
    window.dispatchEvent(new Event(SETTLED))
  }, [attempts])
  const seen = useCallback(() => {
    if (unseen.current) settle(unseen.current)
    unseen.current = null
  }, [settle])
  useEffect(() => {
    if (!receipt) return
    // Only time in front counts. In a tab in the background nobody sees it.
    let timer: ReturnType<typeof setTimeout>
    const watch = () => {
      clearTimeout(timer)
      if (document.visibilityState === 'visible') timer = setTimeout(seen, SEEN_MS)
    }
    watch()
    document.addEventListener('visibilitychange', watch)
    return () => {
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', watch)
    }
  }, [receipt, seen])

  const key = canonical(intent)
  useEffect(() => {
    let current = true
    const look = () => void attempts.unanswered(live.current.intent).then((u) => current && setUnanswered(u))
    look()
    // The browser can bring back an old page as it was, after a newer one got the answer.
    window.addEventListener('pageshow', look)
    window.addEventListener(SETTLED, look)
    return () => {
      current = false
      window.removeEventListener('pageshow', look)
      window.removeEventListener(SETTLED, look)
    }
  }, [attempts, key, status])

  const press = useCallback(async (event: MouseEvent<HTMLElement>) => {
    // Script cannot set isTrusted, so this separates a person's click from an agent's.
    const person = event.nativeEvent?.isTrusted === true
    if (sending.current || !live.current.usable) return
    let approvedAt = new Date()
    if (!person) {
      let grant = desk.consume()
      if (!grant) {
        if ((await desk.request()) !== 'approved') return
        grant = desk.consume()
      }
      if (!grant || sending.current || !live.current.usable) return
      approvedAt = new Date(grant.at)
    }
    sending.current = true
    const { intent: agreed, onComplete: complete } = live.current
    const decision: Decision = { by: person ? 'person' : 'agent-with-approval', approvedAt: approvedAt.toISOString() }
    if (person) desk.decline()
    desk.clearNotice()
    desk.hold(true)
    setStatus('sending')
    let sent = ''
    try {
      // The id is kept before anything is sent, so a reload in between cannot lose it.
      const { id, again, decision: decided } = await attempts.begin(agreed, decision, { replaces: latestCounts })
      sent = id
      const { reference, signed, proof } = await complete(agreed, { ...decided, idempotencyKey: id })
      setReceipt(await makeReceipt({ ...decided, again, intent: agreed, reference, signed, proof, completedAt: new Date().toISOString() }))
      unseen.current = id
      setStatus('done')
    } catch (error) {
      if (error instanceof Refused) {
        settle(sent)
        setReason({ text: error.message, reload: error.reload })
        setStatus('refused')
      } else {
        setReason({ text: error instanceof Unconfirmed ? error.message : '', reload: false })
        setStatus('failed')
      }
    } finally {
      sending.current = false
      desk.hold(false)
    }
  }, [desk, attempts, settle, latestCounts])

  /** An agent can press "Order another" before its customer saw the receipt, so only a person's click counts as seen. */
  const reset = useCallback((person = false) => {
    if (person) seen()
    setReceipt(null)
    setStatus('open')
    desk.clearNotice()
  }, [desk, seen])

  return { desk, waiting: state.waiting, last: state.last, unanswered, reason, status, receipt, press, reset }
}

export type Journey = ReturnType<typeof useJourney>
