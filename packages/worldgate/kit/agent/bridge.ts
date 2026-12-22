'use client'
import { type AgentAction, createAgent, registerTools } from '@ui-sdk/react/agent'

type Agent = ReturnType<typeof createAgent>
let agent: Agent | undefined

// The kit's own controls only need these two. Forms and shop links are plain HTML, so the bridge never sees them.
const SAFE = new Set(['setValue', 'press'])

/**
 * One bridge per page. A visitor's own assistant can read the page and use its controls.
 * Anything marked with data-agent-confirm is refused here. Add your own approval step
 * before you let an agent finish a purchase.
 */
export function getWorldAgent(): Agent {
  if (!agent) {
    const allow = (step: Pick<AgentAction, 'action' | 'confirm'>) => !step.confirm && SAFE.has(step.action)
    agent = createAgent({ allow })
    try {
      registerTools(agent, { allow })
    } catch {
      // WebMCP is a browser trial. Without it the bridge still serves your own assistant.
    }
  }
  return agent
}
