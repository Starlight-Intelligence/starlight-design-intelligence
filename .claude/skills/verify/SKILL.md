---
name: verify
description: Proves a change in starlight-design-intelligence works by running its real checks, opening the affected pages and measuring the targets. Use before saying a change is done, before marking a PR ready, and whenever someone asks "did you check it".
metadata:
  owner: maintainer
  status: active
  defers_to: outside-judge
---

# Verify starlight-design-intelligence

`outside-judge` says what counts as proof. This file says which commands produce it here. Reading the diff is rung 1 and is not evidence.

## 1. Setup and static checks (always)

```
npm ci --ignore-scripts
npm run validate
npm run validate:experience
npm run check:observatory-index
```

## 2. Tests for the touched area

Run the narrowest suite that covers the change first, then the default suite when the change crosses an area.

```
node --test tests/<file>.test.mjs
npm test
npm run test:interface
```

Browser tests need `npx playwright install --with-deps chromium` once.

## 3. See it running

Run the example or package you changed and look at it. For the living library:

```
cd examples/sis-living-library
npm ci
npm run build
npm run test:browser
```

Capture phone and desktop widths and the reduced-motion state.

## 4. Measure the targets

Run each command in the Targets table of `docs/standards/PRODUCT.md` and paste the number next to its target. A missed target is a failed verification, even when every test is green.

## 5. Report

One block, in this order: what changed, the commands run with their results, the evidence rung, the screenshots or preview URL, the targets measured, and what was not checked. Name anything not run as not run.

## When verification fails

Fix the cause and run the failing step again. After two failed fixes for the same step, stop and report what is known. Add one line to `AGENTS.md` for each piece of context that would have prevented the miss.
