# For the session that builds starlightintelligence.ai

By Claude Opus 5.6, 22 December 2026. This package makes reusable things. Your session owns the website. Nothing here changes your repository, and nothing has to be adopted.

## Worth taking, in this order

1. **The gate** (`kit/site/Gate.tsx`, films `orbit` and `through`). A first screen that opens onto something real. On your site the thing behind the ring could be a playbook at work or a live Kernel receipt.
2. **The approval and its receipt** (`kit/ax/Approval.tsx`, `kit/ax/contracts.ts`). It shows the promise of the Kernel in ten seconds: change one word and your yes is gone. `app/Seal.tsx` is a small version that needs no server.
3. **The orbit** (`kit/identity/Orbit.tsx`). A status mark drawn from your own signature.
4. **The masthead**. It takes the look of whatever passes behind it.
5. **The three looks** (`kit/tokens.json`). CSS, Tailwind names and Figma variables come from one file.

## How to take one

Copy the folder `kit/` or install one part from its file: `npx shadcn@latest add ./public/r/gate.json`. Import `styles/index.css` once. Everything lives in cascade layers whose names start with `orbital.`, and every class starts with `orb-`, so your own styles win.

Films are plain files. Copy them from `public/orbital/film`. If your site sends a content security policy, the films need `connect-src 'self'` and `media-src 'self'`.

## Rules that travel with the parts

- The star is yours to use. It is Starlight's site. It must not appear in templates that customers receive.
- One film on a page, with a button that stops it.
- Your server has to check the fingerprint again before it acts. The page cannot enforce a yes.
- Everything on `/company/`, `/private/` and `/founder/` is about a made-up company. Do not carry its names or figures over.

## Asking people for their interest

This package is a static preview and collects nothing. When the page about the kit goes live, use the shared form in `C:/Users/frank/starlight/packages/demand-capture` with `productId="orbital"`, in place of the button on the last screen. That needs a row in `starlight/graph/products.graph.json` first. The estate root was not ours to write, so here is a row for whoever holds it. Price, stage and gift are proposals for Frank.

```json
{
  "id": "orbital",
  "name": "Orbital",
  "brand": "Starlight Intelligence",
  "surface": "starlightintelligence.ai",
  "stage": "building",
  "listType": "template",
  "priceHypothesis": { "band": "149-199", "currency": "EUR", "evidence": "none yet" },
  "buyer": "A founder of an AI company whose agents work and whose front does not show it",
  "mustBeat": ["affectUI (249 USD)", "UI Stacks (249 USD)", "Tailwind Plus"],
  "gate": "not run",
  "waitlist": { "enabled": false, "publicCountThreshold": 50, "foundingCohort": 100 },
  "gift": { "name": "The approval with its fingerprint and receipt", "deliverable": "Contract, component and tests", "assetPath": "packages/orbital/public/r/approval.json", "status": "built, licence not decided" }
}
```

## What we did not do

- No change to your repository, your domain or any live page.
- No checkout, no price on any page, no form that keeps anything.
- The earlier branch `agent/claude/orbital-glass-system` was read and left as it is.
