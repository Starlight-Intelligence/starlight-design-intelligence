# Starlight Cinematic Web & Material Intelligence System

End-to-end operating playbook connecting native visual generation, PBR material authoring, local provenance (`visual-intelligence`), cloud media delivery (`starlight-dam`), `@starlight/materials`, the interactive `apps/material-atlas` hub, `starlight-v0`, and Cloudflare static hosting.

## 1. Architecture at a Glance

1. **Brand Direction & Taste Contracts:** `brand-packs/*`, `DESIGN.md`, and `_intelligence/brand-worlds.md` enforce clear separation across `Starlight Intelligence`, `GenCreator`, `Arcanea`, `Dragonhearts` (collector imprint mode under `publishing-house`), and `FrankX`.
2. **Master Visual & PBR Pipeline:** Generate art-directed macro photography and 16:9 hero scenes natively via Antigravity / Nano Banana (and 4 to 12 second loops via Veo; Higgsfield stays disabled unless an approved `/hf-plan` exists). Derive 2K to 4K PBR texture sets (albedo, OpenGL normal, roughness, metalness, AO, transmission, thickness) and Draco/KTX2 GLBs (`<= 1.5 MB`) in Blender with Poly Haven CC0 EXR HDRIs.
3. **Provenance & Cloud DAM (`visual-intelligence` + `starlight-dam`):** Keep original masters in `assets/masters/` (`4K` / R2 archival bucket) and convert web derivatives to `assets/web/*.webp` (`<= 350 KB`, `1200px` to `1440px` wide). Record SHA-256 digests and generation metadata in `.vis.provenance.json` sidecars and `dam-ingest-manifest.json`.
4. **Living Material Primitives (`packages/materials`):** `@starlight/materials` provides the 15-material catalog, `compileExperienceBrief()`, `GlassSurface` (8 ms 12-frame `gl.finish()` probe + CSS blur + opaque reduced-transparency still), and shadcn registry items (`public/r/*.json`).
5. **Material Atlas & Studio Hub (`apps/material-atlas`):** Next.js 16 static export portal (`output: 'export'`) giving Frank four interactive surfaces: `/` Studio Hub (Gallery, Spatial Canvas, Matrix), `/materials` Material Atlas & Lighting Lab, `/assets` Asset & Vector Proof Bench + DAM panel, and `/studio` Experience Brief Assembler, Skill Library, and Kits ladder.

## 2. How to Use the Workflow for Any New Website or Kit

1. Open `/materials` in `apps/material-atlas` to select 1 to 3 materials matching your target universe and verify their behavior across all four lighting rigs and reduced-motion modes.
2. Open `/studio` (or call `compileExperienceBrief()` in TypeScript) to select your Universe, Experience Pattern (`01` through `06`), materials, and target harness (`v0`, `codex`, or `claude-code`).
3. Copy or download the compiled Markdown brief and pass it into `v0_generate_branded`, `v0 Git Import` (on `v0-template-os`), Codex, or Claude Code along with the pinned `/assets/web/*.webp` URLs.
4. Harden the generated Next.js 16 surface:
   - Keep `LCP <= 2500 ms` and initial hero images `<= 350 KB`.
   - Enforce strictly one active GPU surface per route (`GlassSurface` or `starlight-liquid`, never both).
   - Keep every public label in sentence case with zero em dashes and zero fabricated metrics.
   - Verify with `scripts/verify_anti_slop.py`, `tsc --noEmit`, and desktop (`1440px`) + mobile (`390px`) browser checks.

## 3. Deployment & Activation Checklist (Human-Gated)

All build outputs and manifests are staged and verified locally. Live Cloudflare deployment, R2 backfill, and paid Stripe/Whop listings remain human-gated per Doctrine 0.

### Deploy Material Atlas Portal to Cloudflare Workers Static Assets
```powershell
cd apps/material-atlas
pnpm build
npx wrangler deploy
```
Or deploy via Cloudflare Pages directly from `apps/material-atlas/out`:
```powershell
npx wrangler pages deploy out --project-name starlight-material-atlas
```

### Deploy `starlight-dam` & Ingest Atlas Masters (when approved)
```bash
# In repos/starlight-dam (follow docs/DEPLOY.md for D1/R2/Vectorize bindings)
npx wrangler deploy

# Ingest the 10 verified Material Atlas masters + WebP derivatives
curl -X POST https://dam.starlight.local/ingest \
  -H "Authorization: Bearer $STARLIGHT_DAM_TOKEN" \
  -H "Content-Type: application/json" \
  --data-binary @apps/material-atlas/public/assets/dam-ingest-manifest.json
```
