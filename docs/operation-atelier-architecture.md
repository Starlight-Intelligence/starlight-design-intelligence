# Operation Atelier Architecture & Estate Reconciliation

> **Mission:** OP27-03 Extension under Operation 2027 (`frankxai/agentic-ops#797`), establishing the Starlight Cinematic Web Experience Factory without duplicating existing infrastructure.

## 1. Reconciled Canonical Infrastructure (Zero New Repos)

| Concern | Canonical Estate Owner | Role in Operation Atelier |
|---|---|---|
| **Portfolio Authority & SKUs** | `frankxai/agentic-ops` (`registry/`) | Governs product IDs, repo placement, release receipts, and ADR-016 authority. |
| **Component Registry & Brand Manifests** | `Starlight-Intelligence/starlight-design-intelligence` (`packages/materials/`) | Houses `@starlight/materials` (`Apache-2.0`, 17 shadcn registry items including 12 reusable UI/cinematic components), 24 SVG ornaments, 6 synthesized PBR packs, and JSON experience manifests. |
| **Media & Binary Lake (R2 + D1)** | `frankxai/starlight-dam` (`media.starlightintelligence.ai`) | Canonical Cloudflare R2 buckets: `starlight-media-archive` (4K masters), `starlight-media-public` (`<= 350 KB` WebP derivatives + 1024px PBR texture packs), and `starlight-media-private` (commercial ZIP archives). |
| **Local Curation & Provenance** | `frankxai/visual-intelligence` | Defines `.vis.provenance.json` sidecar schema and SQLite/R2 private preview signing (`vis-media`). |
| **Next.js 16 Commerce / Template Base** | `frankxai/v0-template-os` (`creator-launch-os`) | Primary deployable Next.js 16 + Tailwind 4 + shadcn storefront starter; receives `@starlight/materials` components + manifests. |
| **GSAP & Interactive Telemetry Reference** | `frankxai/starlight-intelligence-web` + `starlightintelligence.ai` | Owns live Starlight Intelligence production web; receives the `Optical Intelligence` experience (`sis` brand pack). |
| **Arcanea Worldforge & Polar Billing Reference** | `Arcanea-Labs/arcanea-ai-app` | Owns `www.arcanea.ai`, `packages/world-engine`, `CANON_LOCKED.md`, and the reference Polar MoR webhook/ledger implementation (`apps/web/lib/billing/` & `lib/shop/`). |
| **Monetisation Rails (ADR-009)** | `frankxai/starlight-platform` (`MONETISATION-RAILS.md`) | Enforces Polar MoR for all digital products/kits/memberships and Stripe BV for B2B bespoke sprints; prohibits Whop, Gumroad, and Etsy. |

## 2. Four Reusable Next.js 16 Boilerplate Archetypes

1. **Marketing & Optical Launch** (`/flagships/optical-intelligence` archetype): Pattern 01 sculptural reveal, `CinematicHeroStage`, single `<= 8 ms` probe GPU stage, and Polar MoR kit offer.
2. **AI Product & Interactive Proof** (`/studio` + `LivingDemoFrame` archetype): Pattern 02 keyboard-accessible artifact tabs, live schema/brief compilation, zero form walls.
3. **Commerce & Collector Edition** (`v0-template-os` + `CollectorEditionShowcase` archetype): Pattern 04 macro plate inspection, binding specifications, fail-closed Polar MoR checkout gate.
4. **Fantasy World Portal** (`/flagships/arcanea-worldforge` archetype): Pattern 03 `WorldPortalHeader`, canon-locked Ten Gates/Five Elements navigation, and seamless 5-map PBR specimens.

## 3. Cross-Team Handoffs (Operation 2027)

- **OP27-01 (Product Architecture):** Optionally register `npm_packages.yaml` and `starlight-v0` adapter semantics in `frankxai/agentic-ops/registry/`.
- **OP27-03 (Codex Draft PR `#171`):** Zero file overlap (`#171` owns `examples/sis-living-library/scripts/*`; PR `#170` owns `packages/materials/`, `apps/material-atlas/`, `kits/`, `skills/`, `docs/`).
- **OP27-05 (Commerce Foundry):** Approve pricing and provision live `approvedCheckoutPath` on `https://buy.polar.sh` for `kits/optical-intelligence-kit/CHECKOUT-CONTRACT.json` before flipping release flags to `true`.
- **OP27-08 (Independent Quality Intelligence):** Perform independent exact-SHA verification and cross-harness `pr-gate.mjs` signoff on Draft PR `#170`.
