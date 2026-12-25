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
  const live = useRef({ intent, onComplete, ready })
  const sending = useRef(false)
  const shown = useRef(false)

  useIsomorphicLayoutEffect(() => {
    live.current = { intent, onComplete, ready }
    desk.setIntent(intent)
  })
  useEffect(() => {
    shown.current = true
    return () => {
      shown.current = false
    }
  }, [])
  useEffect(() => {
    getAgent()
    return registerDesk(intent.action, desk)
  }, [desk, intent.action])

  const key = canonical(intent)
  useEffect(() => {
    let current = true
    const look = () => void attempts.unanswered(live.current.intent).then((u) => current && setUnanswered(u))
    look()
    // The browser can bring back an old page as it was, after a newer one got the answer.
    window.addEventListener('pageshow', look)
    return () => {
      current = false
      window.removeEventListener('pageshow', look)
    }
  }, [attempts, key, status])

  const press = useCallback(async (event: MouseEvent<HTMLElement>) => {
    // Script cannot set isTrusted, so this separates a person's click from an agent's.
    const person = event.nativeEvent?.isTrusted === true
    if (sending.current || !live.current.ready) return
    let approvedAt = new Date()
    if (!person) {
      let grant = desk.consume()
      if (!grant) {
        if ((await desk.request()) !== 'approved') return
        grant = desk.consume()
      }
      if (!grant || sending.current || !live.current.ready) return
      approvedAt = new Date(grant.at)
    }
    sending.current = true
    const { intent: agreed, onComplete: complete } = live.current
    const decision: Decision = { by: person ? 'person' : 'agent-with-approval', approvedAt: approvedAt.toISOString() }
    if (person) desk.decline()
    desk.clearNotice()
    desk.hold(true)
    setStatus('sending')
    try {
      // The id is kept before anything is sent, so a reload in between cannot lose it.
      const { id, again, decision: decided } = await attempts.begin(agreed, decision, { replaces: latestCounts })
      const { reference, signed, proof } = await complete(agreed, { ...decided, idempotencyKey: id })
      setReceipt(await makeReceipt({ ...decided, again, intent: agreed, reference, signed, proof, completedAt: new Date().toISOString() }))
      // Last, so a problem with the receipt cannot turn a retry into a second order.
      // Somebody who left the page did not see the answer. The id stays, so pressing again shows this
      // order instead of making a second one.
      if (shown.current) await attempts.settle(agreed)
      setStatus('done')
    } catch (error) {
      if (error instanceof Refused) {
        await attempts.settle(agreed)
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
  }, [desk, attempts, latestCounts])

  const reset = useCallback(() => {
    setReceipt(null)
    setStatus('open')
    desk.clearNotice()
  }, [desk])

  return { desk, waiting: state.waiting, last: state.last, unanswered, reason, status, receipt, press, reset }
}

export type Journey = ReturnType<typeof useJourney>
