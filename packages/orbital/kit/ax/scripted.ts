import { emptyRun, fingerprint, openRequest, ranOut, reduce, type Intent, type Party, type Receipt, type Request, type Run, type RunEvent, type Runtime, type Step } from './contracts'

type Ask = {
  id: string
  by: string
  why: string
  ifNot: string
  undo: string
  yes: string
  /** Built from the run at that moment, so an edited letter produces a different request. */
  intent: (run: Run) => Intent
  /** Shown once approved, before the outside world has answered. */
  doing: RunEvent[]
  takes: number
  done: RunEvent[]
  /** If the connection drops in between: ask the outside world what happened before trying again. */
  recheck: RunEvent[]
  /** What it answers. False means nothing arrived: no receipt is written and the person is asked again. */
  arrived?: boolean
  declined: RunEvent[]
  risk?: Request['risk']
  reasons?: string[]
  /** How long a yes counts, in minutes from the moment it is asked. */
  minutes?: number
}

/** The steps in a list of events, with something changed about each of them. */
const steps = (events: RunEvent[], change: Partial<Step>) => events.flatMap((e): RunEvent[] => (e.type === 'step' ? [{ type: 'step', step: { ...e.step, ...change } }] : []))

/** One beat of a script: wait, then say something. `ask` holds the script until a person decides. */
export type Beat = { after: number; events: RunEvent[]; ask?: Ask }
export type Script = { parties: Party[]; limit: number; currency: string; question: string; memory?: RunEvent[]; beats: Beat[]; edited?: (run: Run, body: string) => RunEvent[] }

/** `lose` drops the connection on purpose, so the recovery screen can be shown and tested. */
export type ScriptedRuntime = Runtime & { lose(): void }

/**
 * A runtime with no server and no model. It plays a script through the same contract a real
 * adapter uses, so every state in the interface can be seen, tested and shown to a client.
 */
export function scripted(script: Script, { pace = 1, now = () => new Date(), ahead = 0, held = false }: {
  pace?: number
  now?: () => Date
  /** Beats already played when the page opens, so a screen can start in the middle of the work. */
  ahead?: number
  /** With `ahead`: stay at that moment until resume() is called, for example when the work comes into view. */
  held?: boolean
} = {}): ScriptedRuntime {
  let run = (script.memory ?? []).reduce(reduce, emptyRun('run', script.parties, script.limit, script.currency))
  let next = 0
  let turn = 0
  let timer: ReturnType<typeof setTimeout> | undefined
  let sending: { request: Request; ask: Ask; at: string } | null = null
  const listeners = new Set<() => void>()

  const send = (...events: RunEvent[]) => { run = events.reduce(reduce, run); listeners.forEach((l) => l()) }
  const wait = (ms: number, then: () => void) => { clearTimeout(timer); timer = setTimeout(then, ms * pace) }
  const kept = () => { const n = run.steps.filter((s) => s.state === 'done').length; return `${n} finished ${n === 1 ? 'step is' : 'steps are'} kept` }
  const active = () => run.state === 'working' || run.state === 'checking'
  /** Would the next beat cost more than the person allowed? Asked before it runs, never after. */
  const tooDear = () => run.spent + (script.beats[next]?.events ?? []).reduce((sum, e) => sum + (e.type === 'spend' ? e.amount : 0), 0) > run.limit
  const limited = (): RunEvent => ({ type: 'state', state: 'stopped', halt: { cause: 'limit', reason: 'The next step would go over your spending limit', kept: kept(), notDone: 'Nothing was sent or bought' } })

  const request = (item: Ask, print: string, id = item.id): Request => ({ id, by: item.by, intent: item.intent(run), print, why: item.why, ifNot: item.ifNot, undo: item.undo, yes: item.yes, state: 'open', ...(item.risk ? { risk: item.risk } : {}), ...(item.reasons ? { reasons: item.reasons } : {}) })

  let asleep = ahead > 0
  if (asleep) {
    run = [{ type: 'begin' as const, question: script.question }, ...script.beats.slice(0, ahead).flatMap((b) => b.events)].reduce<Run>(reduce, run)
    next = ahead
    const waiting = script.beats[next - 1]?.ask
    if (waiting) run = reduce(run, { type: 'ask', request: request(waiting, '') })
    else if (tooDear()) run = reduce(run, limited())
  }

  const ask = async (item: Ask, id = item.id) => {
    const mine = turn
    const asked = request(item, '', id)
    const print = (await fingerprint(asked.intent)) ?? 'unavailable'
    // The time starts when it is really asked, and not while a page is being built.
    if (mine === turn) send({ type: 'ask', request: { ...asked, print, ...(item.minutes ? { until: new Date(now().getTime() + item.minutes * 60_000).toISOString() } : {}) } })
  }

  const play = () => {
    const beat = script.beats[next]
    if (!beat) return
    wait(beat.after, () => {
      if (tooDear()) { send(limited()); return }
      next++
      send(...beat.events)
      if (beat.ask) void ask(beat.ask)
      else play()
    })
  }

  const finish = async () => {
    if (!sending) return
    const { request: asked, ask: item, at } = sending
    const mine = turn
    const body: Omit<Receipt, 'fingerprint'> = { intent: asked.intent, by: 'agent-with-approval', approvedAt: at, completedAt: now().toISOString(), reference: asked.print.slice(0, 8) }
    const receipt = { ...body, fingerprint: await fingerprint(body) }
    if (mine !== turn || !sending) return
    sending = null
    send({ type: 'receipt', receipt }, ...item.done)
    play()
  }

  const wake = () => {
    asleep = false
    const last = script.beats[next - 1]
    if (last?.ask) void ask(last.ask)
    else if (active()) play()
  }

  return {
    get: () => run,
    subscribe(listener) {
      listeners.add(listener)
      if (asleep && !held) wake()
      return () => { listeners.delete(listener) }
    },
    begin(question) { asleep = false; clearTimeout(timer); turn++; next = 0; sending = null; send({ type: 'begin', question }); play() },
    decide(id, print, decision, because) {
      const asked = run.requests.find((r) => r.id === id)
      const item = script.beats[next - 1]?.ask
      if (!asked || !asked.print || asked.state !== 'open' || !item) return
      if (decision === 'approved' && ranOut(asked, now())) { send({ type: 'decide', id, decision: 'expired' }); return }
      const mine = turn
      void (async () => {
        const same = print === asked.print && ((await fingerprint(item.intent(run))) ?? 'unavailable') === print
        if (mine !== turn || run.requests.find((r) => r.id === id)?.state !== 'open') return
        if (!same) { send({ type: 'decide', id, decision: 'changed' }); await ask(item, `${id}+`); return }
        send({ type: 'decide', id, decision, ...(because ? { because } : {}) }, { type: 'state', state: 'working' })
        if (decision === 'declined') { send(...item.declined); play(); return }
        sending = { request: asked, ask: item, at: now().toISOString() }
        send(...item.doing)
        wait(item.takes, () => void finish())
      })()
    },
    askAgain(id) {
      const old = run.requests.find((r) => r.id === id)
      const item = script.beats[next - 1]?.ask
      if (!old || !item || sending || (old.state !== 'expired' && !(old.state === 'open' && ranOut(old, now())))) return
      if (old.state === 'open') send({ type: 'decide', id, decision: 'expired' })
      void ask(item, `${id}+`)
    },
    pause() {
      if (!active() || sending) return
      clearTimeout(timer)
      send({ type: 'state', state: 'paused', halt: { cause: 'person', reason: 'Paused by you', kept: kept(), notDone: 'Nothing is running and nothing was sent' } })
    },
    stop() {
      if ((!active() && run.state !== 'paused') || sending) return
      clearTimeout(timer)
      send({ type: 'state', state: 'stopped', halt: { cause: 'person', reason: 'Stopped by you', kept: kept(), notDone: 'Nothing was sent' } })
    },
    resume() {
      if (asleep) { wake(); return }
      if (!['stopped', 'paused', 'interrupted'].includes(run.state)) return
      send({ type: 'state', state: run.check?.state === 'running' ? 'checking' : 'working' })
      if (!sending) { play(); return }
      const { request: asked, ask: item } = sending
      send(...item.recheck)
      wait(item.takes, () => {
        if (item.arrived !== false) { void finish(); return }
        sending = null
        send(...steps(item.doing, { state: 'failed', result: 'It never arrived. Nothing was sent' }))
        void ask(item, `${asked.id}+`)
      })
    },
    lose() {
      if (!active()) return
      clearTimeout(timer)
      if (sending) send(...steps(sending.ask.doing, { state: 'unknown' }))
      send({ type: 'state', state: 'interrupted', halt: sending
        ? { cause: 'connection', reason: 'The connection dropped', kept: kept(), notDone: 'Nothing will be sent twice', unknown: `Whether this went through: ${sending.request.intent.action.toLowerCase()}` }
        : { cause: 'connection', reason: 'The connection dropped', kept: kept(), notDone: 'Nothing was sent' } })
    },
    setLimit(amount) { send({ type: 'limit', amount }) },
    forget(id) { send({ type: 'forget', id }) },
    edit(body) {
      const events = script.edited?.(run, body)
      if (!events) return
      send(...events)
      const open = openRequest(run)
      const item = script.beats[next - 1]?.ask
      if (open && item) { send({ type: 'decide', id: open.id, decision: 'changed' }); void ask(item, `${open.id}+`) }
    },
  }
}

/** A run that is only being looked at: a finished one, or one kept as an example. */
export function still(events: RunEvent[], parties: Party[], limit: number, currency = 'EUR'): Runtime {
  let run = events.reduce(reduce, emptyRun('still', parties, limit, currency))
  const listeners = new Set<() => void>()
  const send = (event: RunEvent) => { run = reduce(run, event); listeners.forEach((l) => l()) }
  const nothing = () => {}
  return { get: () => run, subscribe(l) { listeners.add(l); return () => { listeners.delete(l) } }, begin: nothing, decide: nothing, pause: nothing, stop: nothing, resume: nothing, edit: nothing, setLimit: (amount) => send({ type: 'limit', amount }), forget: (id) => send({ type: 'forget', id }) }
}
