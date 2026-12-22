import type { Complete } from '@/kit/index'

export const complete: Complete = async (intent, { idempotencyKey }) => {
  const response = await fetch('/api/complete', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ journey: intent.journey, data: intent.data, total: intent.total?.amount, idempotencyKey }),
  })
  if (!response.ok) throw new Error(`The server answered ${response.status}`)
  return response.json()
}
