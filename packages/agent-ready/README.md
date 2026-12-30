# Agent-ready Buy page

A finished page for buying a product that an AI agent can operate. The agent fills in the page. A person approves before anything is final. The approval code works for pages of your own too.

**What the question protects against:** agents that use the page's own tools (`starlightAgent` and WebMCP), and clicks made by script. An agent that drives the browser with a real mouse or keyboard looks like your customer, and it gets no question. In our test it ordered 4 times out of 4 that way. For orders where that matters, let your server ask for a proof from the customer's own device, such as a passkey.

Built on [Vercel UI SDK](https://ui-sdk.dev) (Apache-2.0, still in beta, pinned to an exact version). For React 19 and shadcn projects. Starlight makes this kit. Vercel and shadcn did not make, review or approve it.

Status: 0.1.0. **There is no licence yet.** You may read the code. Until a licence is added, you may not use it in a project.

## What the kit adds

UI SDK lets an agent read and operate components, and can ask a person before a marked action. This kit adds what a real page needs around that:

- **A yes covers one exact request.** Change the quantity while the question is open and the question closes. Changing it back does not reopen it.
- **A yes works once**, and expires after 15 seconds if it is not used.
- **An early tap does not count.** Approve wakes up half a second after the question appears, so a click already on its way cannot say yes.
- **An agent cannot approve for itself.** The answer buttons are hidden from it, and a click made by script does not count.
- **Some things can be for people only.** Put them in an element with `data-agent-hidden`, and an agent cannot see them.
- **Every order ends in a receipt** that says how it was approved, by a click or by a yes to the agent, with a fingerprint that shows later edits.
- **Every state is designed:** blocked, waiting, declined, changed, sending, failed and done.

## What it cannot do

A program that moves the real mouse, or drives the browser from outside, looks like a person to any web page. The kit cannot tell them apart. For costly actions, confirm again on your server, for example with a passkey (WebAuthn) signed over the exact order, or with your payment provider.

The page is never the authority on price. `app/api/complete/route.ts` shows a server that works out the price itself and answers a repeated request with its first result. The example below uses it. Your own server has to do three things, because the page tells people that trying again is safe:

- **Store `idempotencyKey` before you place anything**, with a unique index, and look it up before you check the price or the stock. A repeated request gets the first result, also when both arrive at the same moment.
- **Tie it to the signed-in customer**, if you have accounts.
- **Say clearly when nothing went through.** `app/complete.ts` turns that answer into `Refused`, and the page shows the reason. Every other error counts as "we do not know".

The page keeps the id of an unanswered request in the tab, so a reload or the back button does not lose it. It stores a fingerprint, never the order. A closed tab, another device or blocked browser storage does lose it. Then only your server knows, so show people their recent orders.

The fingerprint shows edits. It is not a signature.

## Install

You need Node 22.18 or newer, pnpm, and a project with React 19 and shadcn. No shadcn yet? Run `npx shadcn@latest init` in your project first.

**1.** In this folder:

```bash
pnpm install
pnpm registry:build
```

**2.** In your own project, with the path to this folder:

```bash
npx shadcn@latest add "path/to/this-folder/public/r/agent-ready.json"
```

**3.** Import the stylesheet once, in your root layout:

```tsx
import '@/components/agent-ready/agent-ready.css'
```

**4.** Copy the sample data and server. Take `app/catalog.ts`, `app/complete.ts` and the folder `app/api` from here, and put them in the `app` folder of your project, or in `src/app` if that is where yours is. They need no changes to run.

**5.** Make a client component, and put it on a page:

```tsx
'use client'
import { product } from '@/app/catalog'
import { complete } from '@/app/complete'
import { Buy } from '@/components/agent-ready'

export function Lamp() {
  return <Buy product={product} onComplete={complete} />
}
```

Start your project and press "Place order". You get a receipt with a reference from the server.

**Then make it yours.** Put your own products in `app/catalog.ts`. In `app/api/complete/route.ts`, put your real order in `place`, and use your database for the `seen` map. Keep the order of the steps: the id is written down first, and then the order is placed. The sample forgets everything when it restarts.

## Looks

The page reads your shadcn colours, so it takes your brand. For the glass look, put `data-look="glass"` on a parent that has a dark background.

The words are in `components/agent-ready/journeys/` and `components/agent-ready/react/`. Dates and money use the format `en-IE`: search for it to change it. The files are yours to edit.

## Add your own parts

`Buy` takes `children`, shown above the total. `onComplete` can return `signed`, a signed receipt from your server, and the page then offers it as a download.

## Build your own page

`useJourney(intent, onComplete, ready)` and `<ActionBar>` carry the approval, the sending and the errors. Put everything that affects the outcome into `intent`: the approval only covers what is in there. If one page has two of these buttons, give each its own words.

## Try it with an agent

In this folder, run `pnpm build` and then `pnpm start`, and open `http://localhost:3000/buy`. "Let the agent do it" plays a fixed script through the real bridge. From the browser console:

```js
starlightAgent.snapshot()
await starlightAgent.act({ steps: [{ ref: 'Quantity', action: 'setValue', args: [3] }] })
```

In browsers with WebMCP, the page offers the same tools to the browser's own agent.

## Checks

```bash
pnpm test       # approval, expiry and receipt rules
pnpm build
pnpm typecheck
```

[Who said yes?](../who-said-yes), next to this package, tests any page of yours the way an agent would. This page reaches level 2 of 3 there: a script cannot finish an order, and a program that moves the mouse still can.

A separate paid kit is in preparation. It has two more pages, a server that asks for the customer's passkey, signed receipts, the browser tests and a test for real AI models. Its tests also run on this page, with ten ways to get past the approval:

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
