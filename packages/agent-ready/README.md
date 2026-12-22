# Agent-ready journeys

Three finished pages that an AI agent can operate: buy a product, book a table, change a plan. The agent fills in the page. A person approves before anything is final.

Built on [Vercel UI SDK](https://ui-sdk.dev) (Apache-2.0, still in beta, pinned to an exact version). React 19 and any shadcn project.

Status: 0.1.0, not on sale. The owner has not set the licence yet, so the package says `UNLICENSED`.

## What the kit adds

UI SDK lets an agent read and operate components, and can ask a person before a marked action. This kit adds what a real page needs around that:

- **A yes covers one exact request.** Change the quantity while the question is open and the question closes. Changing it back does not reopen it.
- **A yes works once**, and expires after 15 seconds if it is not used.
- **An early tap does not count.** Approve wakes up half a second after the question appears, so a click already on its way cannot say yes.
- **An agent cannot approve for itself.** The answer buttons are hidden from it, and a click made by script does not count.
- **Some things are for people only.** An agent cannot see "Close account".
- **Every order ends in a receipt** that says who decided, with a fingerprint that shows later edits.
- **Every state is designed:** blocked, waiting, declined, changed, sending, failed and done.

## What it cannot do

A program that moves the real mouse, or drives the browser from outside, looks like a person to any web page. The kit cannot tell them apart. For costly actions, confirm again on your server, for example with a passkey or your payment provider.

The page is never the authority on price. `app/api/complete/route.ts` shows a server that works out the price itself and answers a repeated request with its first result. It takes the same body as the example below. Store `idempotencyKey` on your own server too: after a failure the page tells people that trying again is safe, and that is only true if you do.

The fingerprint shows edits. It is not a signature.

## Install

In this folder:

```bash
pnpm install && pnpm registry:build
```

Then in your own project, with the path to this folder:

```bash
npx shadcn@latest add path/to/this-folder/public/r/agent-ready.json
```

Import the stylesheet once, in your root layout:

```tsx
import '@/components/agent-ready/agent-ready.css'
```

Then use a journey from a client component:

```tsx
'use client'
import { Buy, type Complete } from '@/components/agent-ready'

const complete: Complete = async (intent, { idempotencyKey }) => {
  const response = await fetch('/api/orders', { method: 'POST', body: JSON.stringify({ ...intent, idempotencyKey }) })
  if (!response.ok) throw new Error('Not placed')
  return response.json() // { reference: string }
}

export function Lamp() {
  return (
    <Buy
      product={{ sku: 'lamp', name: 'Table lamp', about: 'Warm and dimmable.', price: 180, currency: 'EUR', optionName: 'Finish', options: [{ value: 'brass', label: 'Brass' }], giftWrap: 12, stock: 12 }}
      onComplete={complete}
    />
  )
}
```

## Looks

The journeys read your shadcn colours, so they take your brand. For the glass look, put `data-look="glass"` on a parent that has a dark picture behind it.

## Build your own journey

`useJourney(intent, onComplete, ready)` and `<ActionBar>` carry the approval, the sending and the errors. Put everything that affects the outcome into `intent`: the approval only covers what is in there. Give each journey on a page its own button words.

## Try it with an agent

`pnpm build && pnpm start`, then open `/buy`. "Let the agent do it" plays a fixed script through the real bridge. From the browser console:

```js
starlightAgent.snapshot()
await starlightAgent.act({ steps: [{ ref: 'Quantity', action: 'setValue', args: [3] }] })
```

In browsers with WebMCP, the page offers the same tools to the browser's own agent.

## Checks

```bash
pnpm test       # approval, expiry and receipt rules
pnpm typecheck
pnpm build
pnpm test:clean # installs the kit in a brand new Next.js app and builds the example above
pnpm test:e2e   # three journeys, two looks, accessibility scan, and ten attacks per journey
```

The e2e agent is a script, not an AI model.
