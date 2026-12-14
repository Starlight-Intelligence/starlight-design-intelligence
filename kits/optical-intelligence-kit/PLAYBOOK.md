# Optical Intelligence Kit: Commercial Launch & Agent Playbook

Operational guide for designers, v0 builders, Codex, and Claude Code teams shipping production experiences with `@starlight/materials`.

---

## 1. Workflow: v0 + Codex / Claude Code + Next.js

1. **Select Brand Manifest & Refero Lock:**
   Start from `packages/materials/manifests/starlight-optical-intelligence.manifest.json`. Keep `Ornn` (`6c30efaa`) + `Expand.ai` (`aa301d27`) + `Anduril` (`773c771a`) principles: single focal hero object, generous visual silence (`40–60%`), hairline proof ledgers, and zero decorative card stacks.
2. **Generate or Refine UI via `v0` (`registry.json` compatible):**
   Import components from the standard shadcn registry schema (`$schema: https://ui.shadcn.com/schema/registry.json`):
   ```bash
   npx shadcn@latest add @starlight/materials-styles \
     @starlight/cinematic-hero-stage \
     @starlight/material-specimen-viewer \
     @starlight/living-demo-frame \
     @starlight/provenance-ribbon
   ```
3. **Engineer & Harden in Codex / Claude Code:**
   - Ensure only **1 active GPU canvas** mounts per route.
   - Keep `useGlassPlan()` + the `<= 8 ms` probe gate active in WebGL stages.
   - Verify static first-viewport render with `prefers-reduced-motion: reduce` active.
4. **Verify Anti-Slop, Build, & Desktop/Mobile Visual QA:**
   Run `pnpm typecheck`, `pnpm build`, `verify_anti_slop.py`, and inspect `1440x900` desktop + `390x844` mobile screenshots before tagging a preview URL.

---

## 2. Commercial Funnel & ADR-009 Polar MoR Enforcement

- **Never invent live checkout links or bypass `CHECKOUT-CONTRACT.json`.**
- Run `node kits/optical-intelligence-kit/verify-checkout-contract.mjs` before every release candidate.
- Run `node kits/optical-intelligence-kit/verify-polar-sandbox-fulfillment.mjs` to prove Standard Webhooks HMAC signature verification, signed R2 fulfillment URL issuance, and immediate refund revocation.
