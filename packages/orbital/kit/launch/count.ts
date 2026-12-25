/**
 * Counts the steps between arriving and signing up. It keeps no cookie, stores nothing on the
 * visitor's device and sends no name, address or number that could follow a person around.
 * So it can say how many got to each step, and never who they were.
 */
export const STEPS = ['seen', 'reached', 'tried', 'copied', 'joined', 'priced'] as const
export type StepName = (typeof STEPS)[number]
export type Said = { name: StepName; place: string }
export type Batch = { v: 1; page: string; said: Said[]; arms: Record<string, 'a' | 'b'> }

const EVENT = 'orbital:funnel'

/** Any part can say that something happened. Nobody listens unless the page has a Funnel, so parts work without one. */
export function say(name: StepName, place = '') {
  if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent<Said>(EVENT, { detail: { name, place } }))
}

/** People who asked their browser not to be tracked are not counted at all. */
export const declined = (nav: { doNotTrack?: string | null; globalPrivacyControl?: boolean }) => nav.doNotTrack === '1' || nav.globalPrivacyControl === true

type Options = { page: string; arms: () => Batch['arms']; send: (batch: Batch) => void; limit?: number }

/** Each step counts once per visit to the page, however often somebody presses. Pure apart from `send`, so it can be tested. */
export function counter({ page, arms, send, limit = 40 }: Options) {
  const had = new Set<string>()
  let waiting: Said[] = []
  const flush = () => { if (!waiting.length) return; const said = waiting; waiting = []; send({ v: 1, page, said, arms: arms() }) }
  return {
    add({ name, place }: Said) {
      const key = `${name}:${place}`
      if (had.has(key) || had.size >= limit) return
      had.add(key)
      waiting.push({ name, place })
      if (name === 'joined') flush()
    },
    flush,
  }
}

export const onSaid = (listen: (said: Said) => void) => {
  const hear = (event: Event) => listen((event as CustomEvent<Said>).detail)
  window.addEventListener(EVENT, hear)
  return () => window.removeEventListener(EVENT, hear)
}
