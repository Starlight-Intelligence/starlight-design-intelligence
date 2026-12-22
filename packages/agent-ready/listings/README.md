# Listings for the agent-ready kit

Written by Claude on 22 December 2026. The owner approved €79 for one developer on that day, for preparing these listings. Nothing here is published and no checkout exists.

## Before either listing goes live

1. **Outside review.** A reviewer from another AI provider reads the code and this copy.
2. **Release gate.** The state of each step is in `release/gate.md`. The kit needs a fresh pass on every step of the estate's product release gate. That includes a buyer test with three AI models, ready to run in `release/buyer-test.md`.
3. **Terms.** The owner approves the licence, the 14 day refund, 12 months of updates and 30 days of help. The listings use the terms proposed in `examples/sis-living-library/docs/COMMERCIAL-LICENSE-DRAFT.md`. That draft must also name this kit.
4. **Seller details.** Seller name, support address and how tax is shown.
5. **One €79 offer.** Glass Core Essential is drafted at the same price. The plan is to launch this kit alone.

## Every claim and its proof

| Claim | Proof |
| --- | --- |
| Three pages, seven states each | `kit/journeys/`, `kit/react/ActionBar.tsx`, `kit/react/ReceiptCard.tsx`, and `e2e/journeys.spec.ts` for sending, failed and blocked |
| A yes covers one exact request and works once | `tests/core.test.mjs`, attacks 3, 4 and 5 in `e2e/attacks.spec.ts` |
| A script on the page cannot approve | attacks 2, 6 and 7 |
| Ten attempts per page to get past the approval | `e2e/attacks.spec.ts`, the numbered tests |
| Receipt with a fingerprint | `kit/core/receipt.ts` and its unit test |
| Installed and built in 26 seconds | `tests/clean-install.sh`, run 50960162627 |
| Desktop, 390 pixels, reduced motion, keyboard answer, accessibility scan | `e2e/journeys.spec.ts`, `playwright.config.ts` |
| Sample server route checks the price | `app/api/complete/route.ts` and `e2e/server.spec.ts` |
| Skill file for coding agents | `skill/agent-ready/SKILL.md` |
| Code is public | the repository is public |

Not claimed, because it is not proven: that a real AI model completes the pages, any sales result, and full accessibility conformance.

## Images

`e2e/listing.spec.ts` takes them from the running kit, so they show the real product. CI keeps them with the test evidence. `phones.png` and `thumbnail.png` are cut from those screens.
