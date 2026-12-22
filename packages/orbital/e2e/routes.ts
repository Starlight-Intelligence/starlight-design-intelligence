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
} as const
export const PARTS = parts.map((p) => p.name)
