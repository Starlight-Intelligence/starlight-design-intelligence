'use client'
import { createAgent, registerTools } from '@ui-sdk/react/agent'

type Agent = ReturnType<typeof createAgent>
let agent: Agent | undefined

/**
 * One bridge per page. A visitor's own assistant can read the page and use its controls.
 * Anything marked with data-agent-confirm is refused here. Add your own approval step
 * before you let an agent finish a purchase.
 */
export function getWorldAgent(): Agent {
  if (!agent) {
    const allow = (step: { confirm?: unknown }) => !step.confirm
    agent = createAgent({ allow })
    try {
      registerTools(agent, { allow })
    } catch {
      // WebMCP is a browser trial. Without it the bridge still serves your own assistant.
    }
  }
  return agent
}
