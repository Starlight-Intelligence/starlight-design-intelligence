import { canonical, type Intent } from './intent'

/** `person` means a real click. A program that drives the browser from outside can make one too. */
export type Decision = { by: 'person' | 'agent-with-approval'; approvedAt: string }
/** `again`: an earlier answer got lost, and the server confirmed the same request later. `signed`: the server's own signed copy, if it makes one. `proof`: how the server knew that it was the customer. */
export type Receipt = Decision & { intent: Intent; again?: boolean; reference: string; signed?: string; proof?: 'passkey'; completedAt: string; fingerprint: string | null }

export async function sha256(text: string): Promise<string | null> {
  if (!globalThis.crypto?.subtle) return null
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
  return [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

export async function makeReceipt(input: Omit<Receipt, 'fingerprint'>): Promise<Receipt> {
  return { ...input, fingerprint: await sha256(canonical(input)) }
}

/**
 * True when nothing on the receipt changed since it was made. This finds edits and copy errors.
 * It is not a signature: anyone can make a new receipt. Sign it on your server if you need proof.
 */
export async function isUnaltered(receipt: Receipt): Promise<boolean> {
  const { fingerprint, ...rest } = receipt
  return fingerprint !== null && fingerprint === (await sha256(canonical(rest)))
}
