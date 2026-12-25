import { canonical, type Intent } from './intent'

export type Verdict = 'approved' | 'declined' | 'changed' | 'expired' | 'busy'
export type Grant = { key: string; at: number }
export type DeskState = { waiting: Intent | null; last: Verdict | null }

/** How long a yes stays usable. The press follows at once, so this only covers a slow device. */
export const GRANT_MS = 15_000

/** A question can appear under a moving finger. Approve does nothing until it has been up this long. */
export const ARM_MS = 500

/**
 * Holds one question for one person.
 *
 * A yes covers one exact request, works once and expires. If any value changes while the
 * question is open, the question closes unanswered. Changing the value back does not reopen it.
 */
export class ApprovalDesk {
  #key = ''
  #intent: Intent | null = null
  #settle: ((v: Verdict) => void) | null = null
  #grant: Grant | null = null
  #askedAt = 0
  #held = false
  #state: DeskState = { waiting: null, last: null }
  #listeners = new Set<() => void>()
  #now: () => number

  constructor(now: () => number = Date.now) {
    this.#now = now
  }

  subscribe = (listener: () => void) => {
    this.#listeners.add(listener)
    return () => void this.#listeners.delete(listener)
  }

  getState = () => this.#state

  /** Call on every render with the current request. */
  setIntent(intent: Intent) {
    const key = canonical(intent)
    if (key === this.#key) return
    this.#key = key
    this.#intent = intent
    this.#grant = null
    if (this.#settle) this.#close('changed')
  }

  /** While a request is being sent there is nothing to ask. */
  hold(on: boolean) {
    this.#held = on
  }

  /** Asks the person. Resolves once, with what happened. */
  request(signal?: AbortSignal): Promise<Verdict> {
    if (!this.#intent || signal?.aborted) return Promise.resolve('expired')
    // One question at a time, so a second call cannot swap what the person is reading.
    if (this.#settle || this.#held) return Promise.resolve('busy')
    this.#grant = null
    this.#askedAt = this.#now()
    return new Promise((resolve) => {
      const onAbort = () => this.#close('expired')
      signal?.addEventListener('abort', onAbort, { once: true })
      this.#settle = (v) => {
        signal?.removeEventListener('abort', onAbort)
        resolve(v)
      }
      this.#set({ waiting: this.#intent, last: null })
    })
  }

  /** `trusted` is the click event's own `isTrusted`. A click made by script cannot approve. */
  approve(trusted: boolean): boolean {
    const now = this.#now()
    if (!trusted || !this.#settle || now - this.#askedAt < ARM_MS) return false
    this.#grant = { key: this.#key, at: now }
    this.#close('approved')
    return true
  }

  decline() {
    if (this.#settle) this.#close('declined')
  }

  /** The page is going away, so nobody can answer any more. */
  leave() {
    if (this.#settle) this.#close('expired')
  }

  /** Uses up the yes. Returns null unless it is unused, recent and for the request as it stands now. */
  consume(): Grant | null {
    const grant = this.#grant
    this.#grant = null
    if (!grant || grant.key !== this.#key || this.#now() - grant.at > GRANT_MS) return null
    return grant
  }

  clearNotice() {
    if (this.#state.last) this.#set({ ...this.#state, last: null })
  }

  #close(verdict: Verdict) {
    const settle = this.#settle
    this.#settle = null
    this.#set({ waiting: null, last: verdict })
    settle?.(verdict)
  }

  #set(state: DeskState) {
    this.#state = state
    for (const listener of this.#listeners) listener()
  }
}
