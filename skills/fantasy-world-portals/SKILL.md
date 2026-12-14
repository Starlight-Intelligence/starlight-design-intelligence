---
name: fantasy-world-portals
description: Design and engineer Arcanea and indie-game world portals combining monumental matte environments, depth parallax, mana crystal/dragonsteel materials, and canon-locked lore navigation.
license: Apache-2.0
open_source: true
distribution: skills.sh
---

# Fantasy World Portals

Use when building Pattern 03 World Portals for `arcanea-ai-app`, game launch microsites, or worldbuilder starter kits.

## World Threshold Sequence

1. **Environmental Vista:** Open on a 16:9 grounded architectural scene (`hero-arcanea-portal.webp`, `<= 350 KB`) with quiet negative space for title and entry action.
2. **Layered Depth:** Use a 16-bit depth map for subtle fine-pointer parallax or staged GSAP scroll reveal, never generic particle clouds.
3. **Material Anchors:** Surface `Dragonsteel`, `Mana Crystal`, `Celestial Stone`, and `Runic Gold` swatches for world objects and Academy realms.
4. **Canon & Lore Threshold:** Verify every proper noun, Gate, and Guardian detail against `arcanea-ai-app/.arcanea/lore/CANON_LOCKED.md` (read-only to agents).

## Guardrails

- Mythic realism over cartoon glow: crystal caustics and forged Damascus steel beat purple neon fog.
- Keep world navigation readable on 390px mobile without forcing WebGL shaders.
- Every character or location visual must include a `.vis.provenance.json` sidecar.
