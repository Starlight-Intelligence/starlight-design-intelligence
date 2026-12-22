'use client'
import { type MouseEvent, useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'
import { ApprovalDesk } from '../core/desk'
import { canonical, type Intent } from '../core/intent'
import { makeReceipt, type Decision, type Receipt } from '../core/receipt'
import { getAgent, registerDesk } from './bridge'

/**
 * Your backend call. Use `idempotencyKey` so a retry cannot charge twice, and check the
 * price again on the server: the page is never the authority on what something costs.
 */
export type Complete = (intent: Intent, decision: Decision & { idempotencyKey: string }) => Promise<{ reference: string }>

export type Status = 'open' | 'sending' | 'done' | 'failed'

const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect
const serverState = { waiting: null, last: null }

export function useJourney(intent: Intent, onComplete: Complete, ready = true) {
  const [desk] = useState(() => new ApprovalDesk())
  const [status, setStatus] = useState<Status>('open')
  const [receipt, setReceipt] = useState<Receipt | null>(null)
  const state = useSyncExternalStore(desk.subscribe, desk.getState, () => serverState)
  const live = useRef({ intent, onComplete, ready })
  const sending = useRef(false)
  const attempt = useRef<{ key: string; id: string } | null>(null)

  useIsomorphicLayoutEffect(() => {
    live.current = { intent, onComplete, ready }
    desk.setIntent(intent)
  })
  useEffect(() => {
    getAgent()
    return registerDesk(intent.action, desk)
  }, [desk, intent.action])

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
    const key = canonical(agreed)
    // The same request keeps its id across retries.
    if (attempt.current?.key !== key) attempt.current = { key, id: crypto.randomUUID() }
    const decision: Decision = { by: person ? 'person' : 'agent-with-approval', approvedAt: approvedAt.toISOString() }
    if (person) desk.decline()
    desk.clearNotice()
    setStatus('sending')
    try {
      const { reference } = await complete(agreed, { ...decision, idempotencyKey: attempt.current.id })
      setReceipt(await makeReceipt({ ...decision, intent: agreed, reference, completedAt: new Date().toISOString() }))
      attempt.current = null
      setStatus('done')
    } catch {
      setStatus('failed')
    } finally {
      sending.current = false
    }
  }, [desk])

  const reset = useCallback(() => {
    setReceipt(null)
    setStatus('open')
    desk.clearNotice()
  }, [desk])

  return { desk, waiting: state.waiting, last: state.last, status, receipt, press, reset }
}

export type Journey = ReturnType<typeof useJourney>
