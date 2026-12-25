import { canonical, type Party, type Receipt, type Request, type RunEvent, type Step } from '../ax/contracts'

/**
 * From the messages of a Vercel AI SDK chat to the events of the contract. The types below describe
 * only what is read, so this file needs no particular version of the `ai` package.
 *
 * It translates and nothing else. Your server still has to check the approval against the exact
 * call before running it: the AI SDK can sign approvals for that, and you should turn it on.
 */
export type ToolPart = {
  type: `tool-${string}`
  toolCallId: string
  state: 'input-streaming' | 'input-available' | 'approval-requested' | 'approval-responded' | 'output-available' | 'output-error' | 'output-denied'
  input?: unknown
  output?: unknown
  errorText?: string
  approval?: { id: string; approved?: boolean; requestReason?: string; reason?: string; isAutomatic?: boolean }
}
export type Part = { type: string } & Record<string, unknown>
export type Message = { id: string; role: string; parts: Part[] }
export type Chat = {
  messages: Message[]
  status: 'submitted' | 'streaming' | 'ready' | 'error'
  stop(): unknown
  sendMessage(message: { text: string }): unknown
  addToolApprovalResponse(answer: { id: string; approved: boolean; reason?: string }): unknown
}

/** How one tool is described to a person. `ask` is needed only for tools that wait for a yes. */
export type Tool = {
  by?: string
  doing: (input: never) => string
  done?: (input: never, output: never) => string
  /** Called again at every change. Take `until` from your server. If you count from now, the first answer is kept while the page is open. */
  ask?: (input: never) => Pick<Request, 'intent' | 'why' | 'ifNot' | 'undo' | 'yes' | 'risk' | 'until' | 'reasons'>
  /** The proof your server wrote. Without it the page shows a finished step and no receipt. */
  receipt?: (input: never, output: never) => Receipt | undefined
}
export type Options = { parties: Party[]; tools: Record<string, Tool>; limit: number; currency?: string; readAt?: string }

export const isTool = (p: Part): p is ToolPart & Part => p.type.startsWith('tool-')
const STATE: Record<ToolPart['state'], Step['state']> = { 'input-streaming': 'running', 'input-available': 'running', 'approval-requested': 'waiting', 'approval-responded': 'running', 'output-available': 'done', 'output-error': 'failed', 'output-denied': 'done' }

/**
 * Pure, so a saved conversation always shows the same run. `prints` holds the fingerprints computed so far,
 * each under the exact content it belongs to. When the content changes, the old one no longer fits.
 * `untils` holds the first time limit seen for each approval, so that it does not move when this runs again.
 */
export function events({ messages, status }: Pick<Chat, 'messages' | 'status'>, options: Options, prints: Record<string, string> = {}, untils: Record<string, string> = {}): RunEvent[] {
  const out: RunEvent[] = []
  const live = status === 'submitted' || status === 'streaming'
  let open = false
  let asked = false
  let soon = false
  let lost = false
  // Calls that did not work, each under exactly what was asked. Only the same request, done again and answered, clears one.
  const broken = new Map<string, string>()
  for (const message of messages) {
    if (message.role === 'user') { out.push({ type: 'begin', question: message.parts.filter((p) => p.type === 'text').map((p) => p.text).join(' ') }); open = asked = soon = lost = false; broken.clear(); continue }
    for (const part of message.parts) {
      if (part.type === 'text' && part.text) out.push({ type: 'answer', text: String(part.text) })
      if (part.type === 'source-url' || part.type === 'source-document') {
        const url = part.url ? String(part.url) : undefined
        out.push({ type: 'source', source: { id: String(part.sourceId), title: String(part.title ?? url ?? 'Document'), kind: url ? 'web' : 'document', where: url ? new URL(url).hostname : 'Whole document', excerpt: '', readAt: options.readAt ?? '', url } })
      }
      if (!isTool(part)) continue
      const tool = options.tools[part.type.slice(5)]
      const input = (part.input ?? {}) as never
      const said = part.approval?.approved
      // The agent is still writing this call, so there is nothing true to say about it yet.
      if (part.state === 'input-streaming') { lost ||= !live; continue }
      const title = tool?.doing(input) ?? part.type.slice(5)
      // No result, and nothing is running any more: nobody knows whether it happened.
      const unknown = !live && said !== false && (part.state === 'input-available' || part.state === 'approval-responded')
      lost ||= unknown
      const request = part.type + canonical(part.input ?? null)
      if (part.state === 'output-error') broken.set(request, title)
      if (part.state === 'output-available') broken.delete(request)
      out.push({ type: 'step', step: {
        id: part.toolCallId,
        by: tool?.by ?? options.parties[0]?.id ?? 'agent',
        title,
        result: said === false ? (part.approval?.reason ? `Not done. You said: ${part.approval.reason}` : 'Not done, because you said no') : part.state === 'output-error' ? part.errorText : part.state === 'output-available' ? tool?.done?.(input, part.output as never) : undefined,
        state: unknown ? 'unknown' : said === false ? 'done' : STATE[part.state],
      } })
      const proof = part.state === 'output-available' ? tool?.receipt?.(input, part.output as never) : undefined
      if (proof) out.push({ type: 'receipt', receipt: proof })
      const waits = part.state === 'approval-requested'
      if (!part.approval || part.approval.isAutomatic) { soon ||= waits; continue }
      if (!tool?.ask) { asked ||= waits; continue }
      const { intent, ...rest } = tool.ask(input)
      const print = prints[canonical(intent)]
      if (!print) { soon ||= waits; continue }
      const state = said === undefined ? 'open' : said ? 'approved' : 'declined'
      out.push({ type: 'ask', request: { id: part.approval.id, by: tool.by ?? 'agent', intent, print, state, ...rest, why: part.approval.requestReason ?? rest.why, ...(untils[part.approval.id] ? { until: untils[part.approval.id] } : {}), ...(said === false && part.approval.reason ? { because: part.approval.reason } : {}) } })
      if (state === 'open') open = true
    }
  }
  if (!out.length || open) return out
  const kept = 'Everything on this page is kept'
  if (asked) out.push({ type: 'state', state: 'needs-you' })
  else if (live || soon) out.push({ type: 'state', state: 'working' })
  else if (lost || status === 'error') out.push({ type: 'state', state: 'interrupted', halt: { cause: 'connection', reason: 'The connection dropped', kept, notDone: 'Nothing will be sent twice', ...(lost ? { unknown: 'Whether the last step went through' } : {}) } })
  // An error does not prove that nothing happened.
  else if (broken.size) out.push({ type: 'state', state: 'failed', halt: { cause: 'error', reason: 'A step did not work', kept, notDone: 'It will not be tried again by itself', unknown: `How far this got: ${[...broken.values()].join(', ')}` } })
  else out.push({ type: 'state', state: 'done' })
  return out
}
