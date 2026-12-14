---
name: v0-art-directed-generation
description: Compile Material Atlas Experience Briefs (brand manifest, material optics, pinned assets, anti-slop laws) into v0, Codex, and Claude Code generation workflows.
license: Apache-2.0
open_source: true
distribution: skills.sh
---

# v0 Art-Directed Generation

Use before calling `starlight-v0` MCP, v0 Git Import (`v0-template-os`), Codex, or Claude Code to build a landing page or product interface.

## Workflow

1. **Assemble the Brief First:** Run `compileExperienceBrief()` from `@starlight/materials/catalog` (or open `/studio` in `apps/material-atlas`) choosing:
   - Exact visual universe (`starlight`, `gencreator`, `arcanea`, `dragonhearts`, or `frankx`)
   - Experience pattern (`01` through `06`)
   - Up to 3 verified materials from the 15-material Atlas
   - Target harness (`v0`, `codex`, or `claude-code`)
2. **Pin Real Assets:** Supply actual `/assets/web/*.webp` or `starlight-dam` transform URLs so v0 never falls back to floating spheres, decorative grids, or generic stock gradients.
3. **Preserve Boundaries:** In `v0-template-os`, keep Server Components as the outer shell, keep catalog data in `lib/`, and install primitives via `npx shadcn@latest add @starlight/<item>`.
4. **Independent Verification:** After code returns from v0, harden in Codex or Claude Code, run `tsc --noEmit`, run `scripts/verify_anti_slop.py`, and inspect 1440px desktop + 390px mobile views plus reduced-motion fallback.
