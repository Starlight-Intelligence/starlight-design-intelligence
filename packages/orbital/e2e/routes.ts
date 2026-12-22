import parts from '../kit/parts.json' with { type: 'json' }

export const ROUTES = {
  store: '/',
  company: '/company/',
  workspace: '/workspace/',
  private: '/private/',
  founder: '/founder/',
  product: '/company/product/',
  pricing: '/company/pricing/',
  about: '/company/about/',
  contact: '/company/contact/',
  docs: '/docs/',
  'docs-approval': '/docs/approval/',
  'docs-yours': '/docs/yours/',
} as const
export const PARTS = parts.filter((p) => !p.alone).map((p) => p.name)
/** Parts that fill a window, and run in one of their own. */
export const ALONE = parts.filter((p) => p.alone).map((p) => p.name)
