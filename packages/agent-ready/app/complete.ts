import { type Complete, Refused, Unconfirmed } from '@/components/agent-ready'

export const complete: Complete = async (intent, { idempotencyKey }) => {
  const response = await fetch('/api/complete', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ ...intent, idempotencyKey }),
  })
  // These two mean that the server looked at it and placed nothing. Anything else means that we do not know.
  if (response.status === 400 || response.status === 409) throw new Refused((await response.json()).error)
  if (!response.ok) throw new Unconfirmed((await response.json().catch(() => null))?.error ?? '')
  return response.json()
}
