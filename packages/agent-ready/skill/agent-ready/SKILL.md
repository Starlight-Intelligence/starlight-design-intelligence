---
name: agent-ready
description: Install, rebrand and extend the Starlight agent-ready journeys (buy, book, account) in a React and shadcn project. Use when someone wants a page that AI agents can operate with a person's approval, asks to add an approval step to an agent action, or mentions agent-ready, WebMCP checkout or the UI SDK agent bridge.
---

# Agent-ready journeys

Files live in `components/agent-ready/`. Read `react/use-journey.ts` and `react/ActionBar.tsx` before you change behaviour.

## Install

1. Check for React 19 and a `components.json`. Without shadcn, run `npx shadcn@latest init` first.
2. In the kit folder run `pnpm install && pnpm registry:build`. In the project run `npx shadcn@latest add <kit folder>/public/r/agent-ready.json`, then import `components/agent-ready/agent-ready.css` once in the root layout.
3. Render `Buy`, `Book` or `Account` from a client component. Pass real data and an `onComplete` that calls the server.
4. On the server, work out the price from your own catalogue, compare it with the request, and store `idempotencyKey` so a retry cannot charge twice. `app/api/complete/route.ts` in the kit folder is a working sample.

## Rebrand

Change the project's shadcn variables. Do not edit colours in `agent-ready.css`. `--ar-ask-color` sets the colour of the question; keep dark text on it readable.

## Add a journey

1. Hold the fields in React state and build one `Intent`. Include every value that affects the outcome.
2. Call `useJourney(intent, onComplete, ready)`.
3. Render `<ActionBar>`, and `<ReceiptCard>` when `journey.receipt` is set.
4. Use UI SDK components with an `aria-label`. An agent cannot find a plain input.
5. Put person-only actions in an element with `data-agent-hidden`, and check `event.nativeEvent.isTrusted`.

## Never

- Approve from code, or call `desk.approve(true)` yourself. Pass the click event's own `isTrusted`.
- Return `true` from an `allow` callback without reading `step.confirm`.
- Call the kit proof against software that controls the real mouse. It is not.
- Take a price from the page.

## Check

Fill the page through `getAgent().act(...)`, press the final button, and confirm that nothing is sent before a person approves. Change a value while the question is open and confirm that it closes.
