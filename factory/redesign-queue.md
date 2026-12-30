# Redesign queue

Generated from `factory/surface/report/surface-audit.json` (24 live properties, measured 2026-12-01)
and `factory/align/report/alignment.json`. Each entry is a brief for a design-factory job, not a
wish. Every claim below is traceable to one of those two files.

Ordered by what a buyer sees first, then by how cheap the fix is.

## 1. gencreator.ai — tier-1, in progress

**Evidence.** Fails the gate at 88% on `viewport-cover` alone. `app/layout.tsx` already exports a
`viewport` object without `viewportFit`. Stack is current: Next 16.4.5, React 19.3.1, Tailwind 4.3.4.

**Job already run.** `factory/jobs/gencreator-hero` — three directions, all 17/17, winner `a` promoted
and shipped. It replaces "read about the platform" with "operate the composer", and it earns the sign
step.

**Remaining.** Land the viewport fix in the owning repo. Then take the winner through the real
integration question: the candidate is a static page and the product is not.

**Status 2026-12-06 — merged and verified in production.** `frankxai/gencreator.ai#424` merged at
`8d077c8` after a Claude sign-off bound to that head. The served meta now reads
`width=device-width, initial-scale=1, maximum-scale=5, user-scalable=yes, viewport-fit=cover`.

The estate audit moved with it: `gencreator.ai` from `fail` at 89% to `pass` at 100%, tier-1
failures 1/3 to 0/3, total gate failures 17 to 16. Two real findings came from the gates on the
way: Codex caught an E2E assertion that encoded the old policy, and the surface guard refused a
change to a protected surface until a brief named how each of its jobs survived.

**Acceptance.** Live surface scores 100% on the audit; safe-area padding resolves to a real value at
390 with a notch.

## 2. starlightintelligence.ai — 13 products, one page

**Evidence.** Fails at 88% on `viewport-cover`. `app/layout.tsx` exports metadata only, so the fix
needs a new `viewport` export, not an edit. It is tier-3 by traffic but it carries the largest product
list in `products.graph.json` (13 rows under Starlight Intelligence), and the brand's own discipline is
`institution, protocol, operator`.

**Direction.** This is the estate's hub, not a satellite. One screen that states the operator
proposition, then a machine-readable surface: the product index as data, not cards. The estate's own
§11.4 says a site only a human can use is last-gen here.

**Acceptance.** A stranger can name what Starlight Intelligence does and find any of the 13 products in
one step. Audit clean. The index is available as JSON at a stable path.

## 3. frankx.ai — tier-1, passing, oldest internals

**Evidence.** Passes the gate at 100%, and it is the estate's typography reference. But it runs Next
16.4.3 on React 18.3.1 and Tailwind 3.4.17 — the only surface combining a current Next with the previous
React and Tailwind generation. Historical excellence score in `properties.graph.json`: 23/50, slowest
property by roughly 10x.

**Direction.** Not a visual redesign first. A runtime lane: React 19 and Tailwind 4, hover gating free,
then re-measure. The page's hierarchy is already the reference; the cost is in the stack.

**Acceptance.** React 19 on the same Next major, Tailwind 4, p75 interaction latency measured before and
after, audit still 100%.

## 4. arcanea.ai — tier-1, passing, six properties one brand

**Evidence.** Passes at 100%. Six live Arcanea surfaces (`arcanea.ai`, `arcanea.dev`, `arcanean.org`,
`arcanealabs.com`, `arcanea.academy`, `akamoto.io`) and the design system is still `audit_required` with
pack `arcanea`.

**Direction.** One brand system across six surfaces is the actual work; a page redesign here would
diverge a family that is already coherent. Run the adoption audit, then fix what it finds.

**Acceptance.** `design_arcanea` moves off `audit_required` with a recorded verdict and the six
surfaces cite the same pack revision.

## 5. agenticincome.ai and gencreator.community — tier-2, both 88%

**Evidence.** Both fail on `viewport-cover` alone. `agenticincome` and `go-agenticincome` share a repo
family, so one layout fix likely clears two domains. `gencreator-community` is a separate repo.

**Direction.** Batch the mechanical fix, then one job each for the actual page: income needs an offer a
buyer can act on without a call, community needs a reason to join this week.

**Acceptance.** Both at 100% on the audit; each has one primary action that works without a human.

## 6. starlightintelligence.org and cecilia.chat — unbound

**Evidence.** Both fail at 88%, and neither has a repo binding in `properties.graph.json`, so no lane
can own the fix. `cecilia.chat` also carries `[OPEN]` as its brand label.

**Direction.** Nothing to design until they are bound. Bind the domain to a repo, then re-audit.

**Acceptance.** `repo` present in the graph, audit re-run, owner named.

## The pattern behind the queue

Seventeen of twenty-four live surfaces fail on the same one-line declaration, and every one of them
fails on nothing else. That is not seventeen design problems; it is one missing rule in whatever
scaffold the estate starts from. The highest-leverage change is not on this list: put
`viewportFit: 'cover'` in the starter every new surface is created from, so the eighteenth surface
cannot repeat it.

The design work that follows is per-brand and cannot be batched.
