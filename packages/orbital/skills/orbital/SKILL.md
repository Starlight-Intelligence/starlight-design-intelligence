---
name: orbital
description: Build or change a website or an agent interface with the Orbital design kit. Use when someone wants to install Orbital parts, turn its sample company into their own, connect agents so that people can approve what they do, choose between its three looks, or check a page against its rules.
---

# Work with Orbital

Orbital is React code that is copied into a project. It has page compositions, film stages, agent parts and three looks. Nothing calls home.

## Before anything else

1. Read `/llms.txt` on the kit's site, or `public/llms.txt` in this package. It holds the rules and one line per part.
2. Read `/r/parts.json` for the parts, with a line on when to leave each one out.
3. If a company is being made, read `/r/blueprint.json`, or `kit/blueprint.json`.

## Make somebody's company

1. Ask the twelve questions in the blueprint, one at a time, and wait for each answer. If an answer is vague, ask once more with an example. Do not answer for them.
2. Repeat the headline and the first action back to the person before writing any page. These two decide the rest.
3. Install the styles once, then only the parts the pages need: `npx shadcn@latest add <host>/r/<name>.json`.
4. Write the answers into the content files. Every fact comes from the person. When something is missing, leave it out and say so.
5. Type-check and build. Look at every page at phone size, then on a laptop, then with motion turned down.

## Connect agents

1. Start with `useAiSdkRun` if the agent streams through the Vercel AI SDK. Otherwise send the events in `ax/contracts.ts`.
2. Give every tool that sends, signs, pays, books or deletes an `ask`. Its `intent` holds the exact content.
3. Before a tool runs without asking, call `may()` on the server. No rule, an unknown amount and a permission that ran out all mean: ask.
4. Refuse a yes after its `until`. Send the reason for a no back to the agent.
5. Work the fingerprint out again on the server before acting, and refuse a yes that differs or was used before. The page cannot enforce this.
6. Show an agent's own word as its own word. Only someone who did not do the work can check it.

## Check a page

A page is ready when all of this is true.

- The headline says what a person gains, in under ten words.
- Something real can be pressed on the first or second screen.
- One film at most plays by itself, and a button stops it.
- Colour appears only where somebody works, waits or has chosen something.
- Nothing is set in capitals, no word in a headline has its own colour, and nothing has a number unless it has an order.
- The empty, waiting, failed and unknown states are drawn.
- No customer, figure or quote is invented. The four-pointed star is not on it.
