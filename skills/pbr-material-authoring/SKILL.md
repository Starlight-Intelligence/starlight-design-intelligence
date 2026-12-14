---
name: pbr-material-authoring
description: Author tileable 2K to 4K PBR texture sets (albedo, OpenGL normal, roughness, metalness, AO, height) and Draco/KTX2 web assets from macro photography or Blender.
license: Apache-2.0
open_source: true
distribution: skills.sh
---

# PBR Material Authoring

Use when turning a visual material concept into reusable 3D, WebGL, and web surface assets that hold up from every camera angle and lighting rig.

## Required Map Contract

Every opaque PBR material requires five maps stored as archival masters in `starlight-dam`:

- **Albedo (`8-bit sRGB`):** Neutral flat diffuse color with all directional shadows and specular glare removed.
- **Normal (`16-bit PNG`):** OpenGL tangent-space micro-relief (`+Y` up).
- **Roughness (`8-bit linear`):** Physical scatter gradient (e.g. `0.04` optical glass, `0.34` etched Damascus, `0.84` cotton parchment).
- **Metalness (`8-bit linear`):** Binary or sharp mask separating metallic inlays (24k foil, gold fuller) from dielectric stone or leather.
- **Ambient Occlusion (`8-bit linear`):** Crevice depth for armor scales, CNC grooves, and blind-debossed lines.

## Web Delivery & Optimization

1. Master textures stay 2048px to 4096px in R2 archival storage; web scenes ship 1024px KTX2 / Basis Universal textures.
2. Compress interactive GLB sculptures with Draco geometry and KTX2 textures under a 1.5 MB hard budget.
3. Pair every 3D scene with a calibrated CC0 studio `.exr` HDRI (e.g. Poly Haven) rather than flat directional lights alone.

## Failure Tells

- Baked shadows inside the albedo map.
- Missing metalness mask on gilded or runic-inlaid materials, making gold look like yellow paint.
- Serving uncompressed 15 MB GLB files on landing pages.
