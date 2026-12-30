import type { Intent, Party } from '../kit/ax/contracts'

/**
 * What the first screen is about. It happened in this repository and anybody can look it up. The
 * visitor signs a copy of it on their own screen, and the page says so.
 */
export const RECORD = {
  pull: 'https://github.com/Starlight-Intelligence/starlight-design-intelligence/pull/183',
  signed: { version: '6bb50bd', at: '2026-12-24T03:10:45Z', href: 'https://github.com/Starlight-Intelligence/starlight-design-intelligence/pull/183#issuecomment-8018653873' },
  next: { version: '857aff8', at: '2026-12-24T14:14:55Z', href: 'https://github.com/Starlight-Intelligence/starlight-design-intelligence/commit/857aff8' },
} as const

/** The rule the visitor signs, in plain words. One word of it matters. */
export const RULE = 'An order needs a person’s yes. The yes counts once, for this exact order. A changed order has to ask again.'
export const WORDS = { from: 'once', to: 'twice' } as const

export const SIGNERS: Party[] = [{ id: 'kit', name: 'This page', does: 'Asks', kind: 'agent' }]

/** Everything the yes covers. Another text is another version, and the checks were not run on it. */
export const signOff = (text: string): Intent => {
  const own = text !== RULE
  return {
    journey: 'sign-off',
    action: 'Sign off this version',
    lines: [
      { label: 'What', value: 'Agent-ready kit, pull request 183' },
      { label: 'Commit', value: `${RECORD.signed.version}${own ? ', with your change' : ''}` },
      { label: 'Checks', value: `7 of 7 passed${own ? ', before your change' : ''}` },
    ],
    data: { pullRequest: 183, commit: RECORD.signed.version, text },
  }
}
