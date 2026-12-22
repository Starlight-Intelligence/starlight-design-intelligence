# Release gate for the agent-ready kit

Prepared by Claude, who also built the kit, on 22 December 2026. The maker cannot pass its own work, so this file collects evidence for the reviewer.

**Verdict: not ready to sell.** No checkout exists. This receipt expires on 22 March 2027, or when the kit changes in a way a buyer would notice.

| Gate | Status | Evidence, or what is missing |
| --- | --- | --- |
| G0 Claims are true | Open | Every product claim has a proof in `listings/README.md`. The owner approved the refund, updates and help on 22 December 2026. The licence text is a draft, so the claims about what a buyer may do are not true yet. |
| G1 It works, checked by machine | Passed, for the reviewer to confirm | Commit `f90b67a`, run 51041652607: 13 of 13 unit tests, 132 of 132 browser and server tests, types and build. The ZIP was made, opened in an empty folder, installed in a new Next.js app and built in 20 seconds. The UI SDK link answers. |
| G2 A buyer can use it | Not run | The test is ready in `buyer-test.md`. It needs paid model calls. |
| G3 Someone else checked | Not run | No reviewer from another AI provider has read this pull request. |
| G4 After the purchase | Not started | No shop, receipt email, support address or refund path exists. |
| G5 The price is right | Open | The owner chose €79 for one developer. The refund, updates and help are approved too. The tax display and the owner's signature on this gate are open, and no buyer has confirmed the price. |

## Defects found while preparing this

Found by reading the kit as a stranger would, at commit `fd6691b`. All five are fixed at `f90b67a`.

| Severity | What a buyer would have seen | Now covered by |
| --- | --- | --- |
| P0 | The README example and the sample server disagreed about the total. Used together, they refused every order. | `e2e/server.spec.ts` |
| P1 | The install steps read as one block, so the kit could be installed into its own folder. | README and skill file, still to be tried by a stranger |
| P1 | On the sample server, a second order without an id got the first order's reference and was never placed. | `e2e/server.spec.ts` |
| P1 | The sample server accepted a booking for a closed day or for text that is not a date. | `e2e/server.spec.ts` |
| P2 | While sending, the button only turned paler. Now the page says "Sending…". | `e2e/journeys.spec.ts` |

## Still open

1. The ZIP has no licence file, and `package.json` says `UNLICENSED`. The README says "not on sale". All three change when the owner approves the text in `licence-draft.md`.
2. The licence must also cover the two sample pictures, `public/dusk.webp` and `public/terrace.webp`.
3. The kit pins UI SDK `0.1.0-beta.24`. On 22 December 2026 the newest version was `0.1.0-beta.26`. Nobody has tested the kit with it.
4. The failure message tells people that trying again is safe. That is only true when the buyer's server stores `idempotencyKey`. The README says so.
5. `registry.json` links to this folder on `main`, which only exists after the merge.
6. The craft receipt, with the comparison to competing products and a critique from another provider, is not written.

## What the owner decides

Seller name, support address, tax display, licence text, and the sale itself.
