import type { Complete } from '@/components/agent-ready'

export const complete: Complete = async (intent, { idempotencyKey }) => {
  const response = await fetch('/api/complete', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ ...intent, idempotencyKey }),
  })
  if (!response.ok) throw new Error(`The server answered ${response.status}`)
  return response.json()
}
