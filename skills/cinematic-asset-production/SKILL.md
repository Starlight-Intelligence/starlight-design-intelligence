---
name: cinematic-asset-production
description: Produce 4K masters, optimized WebP derivatives under 350 KB, seamless Veo motion loops, and VIS provenance sidecars ready for starlight-dam ingest.
license: Apache-2.0
open_source: true
distribution: skills.sh
---

# Cinematic Asset Production

Use when creating hero photography, macro material studies, depth maps, or short ambient motion loops for Starlight, Arcanea, GenCreator, Dragonhearts, or FrankX.

## Tool Routing Policy

- **Default pipeline:** Use Antigravity native image generation / Nano Banana for macro stills and environment masters, Blender + Poly Haven CC0 for 3D renders and HDRIs, and Veo for 4 to 12 second loops.
- **Higgsfield gate:** Never invoke Higgsfield tools or skills without an approved written `/hf-plan` and credit cap from Frank.

## Derivative & Provenance Pipeline

1. Store original generation masters under `assets/masters/` (`4K` or max native output).
2. Encode responsive web derivatives under `assets/web/*.webp` scaled to 1200px to 1440px wide, guaranteeing **every hero or macro WebP stays at or below 350 KB**.
3. Visually inspect every generated image before accepting it: reject any readable gibberish text, extra fingers, watermark artifacts, or muddy AI gradients.
4. Generate a `.vis.provenance.json` sidecar for every asset recording `asset_id`, SHA-256 hashes of master and web bytes, pixel dimensions, model, exact prompt, asset tier (`Tier B`), and rights (`owned-generated`).
5. Emit a `starlight-dam.ingest-manifest.json` entry so `starlight-dam` (`POST /ingest`) deduplicates and indexes the asset into R2 + D1.
