import type { Intent, Party, RunEvent, Step } from '../ax/contracts'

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
  addToolApprovalResponse(answer: { id: string; approved: boolean }): unknown
}

/** How one tool is described to a person. `ask` is needed only for tools that wait for a yes. */
export type Tool = {
  by?: string
  doing: (input: never) => string
  done?: (input: never, output: never) => string
  ask?: (input: never) => { intent: Intent; why: string; ifNot: string; undo: string; yes: string }
}
export type Options = { parties: Party[]; tools: Record<string, Tool>; limit: number; currency?: string; readAt?: string }

export const isTool = (p: Part): p is ToolPart & Part => p.type.startsWith('tool-')
const STATE: Record<ToolPart['state'], Step['state']> = { 'input-streaming': 'running', 'input-available': 'running', 'approval-requested': 'waiting', 'approval-responded': 'running', 'output-available': 'done', 'output-error': 'failed', 'output-denied': 'done' }

/** Pure, so a saved conversation always shows the same run. `prints` holds the fingerprints computed so far. */
export function events({ messages, status }: Pick<Chat, 'messages' | 'status'>, options: Options, prints: Record<string, string> = {}): RunEvent[] {
  const out: RunEvent[] = []
  const live = status === 'submitted' || status === 'streaming'
  let open = false
  let lost = false
  for (const message of messages) {
    if (message.role === 'user') { out.push({ type: 'begin', question: message.parts.filter((p) => p.type === 'text').map((p) => p.text).join(' ') }); open = lost = false; continue }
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
      // Approved, no result, and nothing is running any more: nobody knows whether it happened.
      const unknown = part.state === 'approval-responded' && said === true && !live
      lost ||= unknown
      out.push({ type: 'step', step: {
        id: part.toolCallId,
        by: tool?.by ?? options.parties[0]?.id ?? 'agent',
        title: tool?.doing(input) ?? part.type.slice(5),
        result: said === false ? 'Not done, because you said no' : part.state === 'output-error' ? part.errorText : part.state === 'output-available' ? tool?.done?.(input, part.output as never) : undefined,
        state: unknown ? 'unknown' : said === false ? 'done' : STATE[part.state],
      } })
      if (!part.approval || part.approval.isAutomatic || !tool?.ask) continue
      const { intent, ...rest } = tool.ask(input)
      const print = prints[part.approval.id]
      if (!print) continue
      const state = said === undefined ? 'open' : said ? 'approved' : 'declined'
      out.push({ type: 'ask', request: { id: part.approval.id, by: tool.by ?? 'agent', intent, print, state, ...rest, why: part.approval.requestReason ?? rest.why } })
      if (state === 'open') open = true
    }
  }
  if (!out.length || open) return out
  if (lost || status === 'error') out.push({ type: 'state', state: 'interrupted', halt: { cause: 'connection', reason: 'The connection dropped', kept: 'Everything on this page is kept', notDone: 'Nothing will be sent twice', ...(lost ? { unknown: 'Whether the last approved step went through' } : {}) } })
  else out.push({ type: 'state', state: live ? 'working' : 'done' })
  return out
}
