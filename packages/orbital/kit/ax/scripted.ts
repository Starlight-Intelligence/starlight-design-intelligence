import { emptyRun, fingerprint, reduce, type Intent, type Party, type Receipt, type Run, type RunEvent, type Runtime } from './contracts'

/** One beat of a script: wait, then say something. `ask` stops the script until a person decides. */
export type Beat = { after: number; events: RunEvent[]; ask?: { id: string; by: string; why: string; ifNot: string; intent: (run: Run) => Intent }; approved?: RunEvent[]; declined?: RunEvent[] }
export type Script = { parties: Party[]; limit: number; currency: string; question: string; beats: Beat[]; edited?: (run: Run, body: string) => RunEvent[] }

/** `lose` drops the connection on purpose, so the recovery screen can be shown and tested. */
export type ScriptedRuntime = Runtime & { lose(): void }

/**
 * A runtime with no server and no model. It plays a script through the same contract a real
 * adapter uses, so every state in the interface can be seen, tested and shown to a client.
 */
export function scripted(script: Script, { pace = 1, now = () => new Date() }: { pace?: number; now?: () => Date } = {}): ScriptedRuntime {
  let run = emptyRun('run', script.parties, script.limit, script.currency)
  let next = 0
  let timer: ReturnType<typeof setTimeout> | undefined
  let turn = 0
  const listeners = new Set<() => void>()
  const send = (...events: RunEvent[]) => { run = events.reduce(reduce, run); listeners.forEach((l) => l()) }

  const ask = async (beat: NonNullable<Beat['ask']>) => {
    const mine = turn
    const intent = beat.intent(run)
    const print = (await fingerprint(intent)) ?? 'unavailable'
    if (mine === turn) send({ type: 'ask', request: { id: beat.id, by: beat.by, intent, print, why: beat.why, ifNot: beat.ifNot, state: 'open' } })
  }

  const play = () => {
    const beat = script.beats[next]
    if (!beat) return
    timer = setTimeout(() => {
      const cost = beat.events.reduce((sum, e) => sum + (e.type === 'spend' ? e.amount : 0), 0)
      if (run.spent + cost > run.limit) {
        send({ type: 'state', state: 'stopped', halt: { reason: 'The next step costs more than your limit.', saved: 'Everything read so far is kept.', notDone: 'Nothing was sent or bought.' } })
        return
      }
      next++
      send(...beat.events)
      if (beat.ask) void ask(beat.ask)
      else play()
    }, beat.after * pace)
  }

  return {
    get: () => run,
    subscribe(listener) { listeners.add(listener); return () => { listeners.delete(listener) } },
    begin(question) { clearTimeout(timer); turn++; next = 0; send({ type: 'begin', question }); play() },
    decide(id, print, decision) {
      const request = run.requests.find((r) => r.id === id)
      const beat = script.beats[next - 1]
      if (!request || request.state !== 'open' || !beat?.ask) return
      const mine = turn
      void (async () => {
        const current = beat.ask!.intent(run)
        const same = print === request.print && ((await fingerprint(current)) ?? 'unavailable') === print
        if (mine !== turn) return
        if (!same) { send({ type: 'decide', id, decision: 'changed' }); await ask({ ...beat.ask!, id: `${id}+` }); return }
        send({ type: 'decide', id, decision }, { type: 'state', state: 'working' })
        if (decision === 'approved') {
          const at = now().toISOString()
          const body: Omit<Receipt, 'fingerprint'> = { intent: request.intent, by: 'agent-with-approval', approvedAt: at, completedAt: at, reference: print.slice(0, 8) }
          const receipt = { ...body, fingerprint: await fingerprint(body) }
          if (mine !== turn) return
          send(...(beat.approved ?? []), { type: 'receipt', receipt })
        } else send(...(beat.declined ?? []))
        play()
      })()
    },
    stop() {
      if (run.state !== 'working' && run.state !== 'checking') return
      clearTimeout(timer)
      send({ type: 'state', state: 'stopped', halt: { reason: 'You stopped this.', saved: `${run.steps.filter((s) => s.state === 'done').length} finished steps are kept.`, notDone: 'Nothing was sent.' } })
    },
    resume() {
      if (run.state !== 'stopped' && run.state !== 'interrupted') return
      send({ type: 'state', state: run.check?.state === 'running' ? 'checking' : 'working' })
      play()
    },
    lose() {
      if (run.state !== 'working' && run.state !== 'checking') return
      clearTimeout(timer)
      send({ type: 'state', state: 'interrupted', halt: { reason: 'The connection dropped.', saved: `${run.steps.filter((s) => s.state === 'done').length} finished steps are kept.`, notDone: 'Nothing was sent.' } })
    },
    setLimit(amount) { send({ type: 'limit', amount }) },
    forget(id) { send({ type: 'forget', id }) },
    edit(body) {
      const events = script.edited?.(run, body)
      if (!events) return
      send(...events)
      const open = run.requests.findLast((r) => r.state === 'open')
      const beat = script.beats[next - 1]?.ask
      if (open && beat) { send({ type: 'decide', id: open.id, decision: 'changed' }); void ask({ ...beat, id: `${open.id}+` }) }
    },
  }
}
