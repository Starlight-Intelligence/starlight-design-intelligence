import type { Intent } from './intent'
import { canonical } from './intent'
import { sha256, type Decision } from './receipt'

/**
 * Throw this from `onComplete` when your server is sure that nothing went through. The page shows the
 * reason. Set `reload` to false when reloading the page would not help.
 */
export class Refused extends Error {
  reload: boolean
  constructor(message?: string, { reload = true }: { reload?: boolean } = {}) {
    super(message)
    this.reload = reload
  }
}

/**
 * Throw this when you do not know whether it went through, and have something useful to say, such as
 * "Sign in again". The page shows it and keeps the id. Any other error does the same without the words.
 */
export class Unconfirmed extends Error {}

type Open = Record<string, { id: string; decision: Decision }>
/** `this`: the request on the page was sent before, without an answer. `earlier`: another one was. */
export type Unanswered = 'this' | 'earlier' | null

/**
 * The ids of requests that may or may not have gone through.
 *
 * When an answer gets lost, the same request keeps its id until your server confirms or refuses it,
 * so the server can see that it is the same request. The ids are in the tab's own storage, because
 * people reload a page that seems stuck. That storage holds a fingerprint of the request, its id and
 * who decided, never what was ordered. A yes is never stored.
 */
export class Attempts {
  #name: string
  #storage: () => Storage
  #newId: () => string
  /** Used when the browser blocks storage. The ids then last as long as the page. */
  #memory: Open | null = null

  constructor(journey: string, storage: () => Storage, newId: () => string = () => crypto.randomUUID()) {
    this.#name = `agent-ready:${journey}`
    this.#storage = storage
    this.#newId = newId
  }

  /**
   * Call before sending. `again` is true when this request was sent before. With `replaces`, sending
   * this one makes all earlier ones out of date, so their ids go.
   */
  async begin(intent: Intent, decision: Decision, { replaces = false } = {}) {
    const key = await this.#key(intent), open = this.#read(), before = open[key]
    const now = before ?? { id: this.#newId(), decision }
    this.#write({ ...(replaces ? {} : open), [key]: now })
    return { ...now, again: Boolean(before) }
  }

  /** Call when the person saw what became of the request with this id. The same request after this is a new one. */
  settle(id: string) {
    this.#write(Object.fromEntries(Object.entries(this.#read()).filter(([, open]) => open.id !== id)))
  }

  async unanswered(intent: Intent): Promise<Unanswered> {
    const key = await this.#key(intent), open = this.#read()
    return open[key] ? 'this' : Object.keys(open).length ? 'earlier' : null
  }

  /** What the server compares: not the words on the page, which can change with the language. */
  async #key({ journey, data, total }: Intent) {
    const text = canonical({ journey, data, total }), hash = await sha256(text)
    // Without a fingerprint only plain text is left, and that stays out of storage.
    if (!hash) this.#memory ??= {}
    return hash ?? text
  }

  #read(): Open {
    if (this.#memory) return this.#memory
    try {
      return JSON.parse(this.#storage().getItem(this.#name) ?? '{}') ?? {}
    } catch {
      return {}
    }
  }

  #write(open: Open) {
    if (!this.#memory) {
      try {
        if (Object.keys(open).length) this.#storage().setItem(this.#name, JSON.stringify(open))
        else this.#storage().removeItem(this.#name)
        return
      } catch {
        // Falls through to memory.
      }
    }
    this.#memory = open
  }
}
