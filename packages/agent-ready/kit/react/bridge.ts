'use client'
import { createAgent, registerTools } from '@ui-sdk/react/agent'
import type { ApprovalDesk } from '../core/desk'

type Agent = ReturnType<typeof createAgent>
type Allow = NonNullable<NonNullable<Parameters<typeof createAgent>[0]>['allow']>

const desks = new Map<string, ApprovalDesk>()
let agent: Agent | undefined

/** Lets React finish the last change, so the person is asked about what is really on screen. */
const settled = () => new Promise<void>((r) => setTimeout(() => setTimeout(r, 0), 0))

/**
 * Free changes go through. A marked action goes to the desk for its button.
 * A marked action with no desk is refused, so a forgotten setup cannot place an order.
 */
const allow: Allow = async (step, { signal }) => {
  if (!step.confirm) return true
  await settled()
  const desk = [...desks].find(([action]) => step.label === action || step.confirm?.startsWith(`${action}. `))?.[1]
  return desk ? (await desk.request(signal)) === 'approved' : false
}

/** One bridge per page. Also offers the tools to the browser's own agent where WebMCP exists. */
export function getAgent(): Agent {
  if (!agent) {
    agent = createAgent({ allow })
    try {
      registerTools(agent, { allow })
    } catch {
      // WebMCP is a browser trial. Without it, your own assistant can still use the bridge.
    }
  }
  return agent
}

export function registerDesk(action: string, desk: ApprovalDesk): () => void {
  if (desks.has(action)) throw new Error(`Two journeys on this page use the button "${action}". Give each its own words.`)
  desks.set(action, desk)
  return () => void desks.delete(action)
}
