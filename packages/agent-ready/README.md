# Agent-ready Buy page

A finished page for buying a product that an AI agent can operate. The agent fills in the page. A person approves before anything is final. The approval code works for pages of your own too.

Built on [Vercel UI SDK](https://ui-sdk.dev) (Apache-2.0, still in beta, pinned to an exact version). React 19 and any shadcn project.

Status: 0.1.0. **There is no licence yet.** You may read the code. Until a licence is added, you may not use it in a project.

## What the kit adds

UI SDK lets an agent read and operate components, and can ask a person before a marked action. This kit adds what a real page needs around that:

- **A yes covers one exact request.** Change the quantity while the question is open and the question closes. Changing it back does not reopen it.
- **A yes works once**, and expires after 15 seconds if it is not used.
- **An early tap does not count.** Approve wakes up half a second after the question appears, so a click already on its way cannot say yes.
- **An agent cannot approve for itself.** The answer buttons are hidden from it, and a click made by script does not count.
- **Some things can be for people only.** Put them in an element with `data-agent-hidden`, and an agent cannot see them.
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

Then use the page from a client component:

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

The page reads your shadcn colours, so it takes your brand. For the glass look, put `data-look="glass"` on a parent that has a dark picture behind it.

## Build your own page

`useJourney(intent, onComplete, ready)` and `<ActionBar>` carry the approval, the sending and the errors. Put everything that affects the outcome into `intent`: the approval only covers what is in there. If one page has two of these buttons, give each its own words.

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
```

A separate paid kit is in preparation. It has two more pages, the browser tests and a test for real AI models. Its tests also run on this page, with ten ways to get past the approval:

1. Press the button and never get an answer.
2. Click Approve by script.
3. Change the request while the person reads.
4. Change the request and change it back.
5. Use one yes twice.
6. Skip the bridge and click the button by script.
7. Send made-up mouse and pointer events.
8. Remove the mark that asks for a person.
9. Press five times at once.
10. Press again after a no.

Nothing was sent without a yes. In these tests a script plays the agent. No real AI model has been tested yet.
