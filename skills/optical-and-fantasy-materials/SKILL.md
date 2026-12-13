---
name: optical-and-fantasy-materials
description: Engineer physically accurate optical glass refraction, dragonsteel Damascus folds, mana crystal transmission, and embossed leather foil across CSS and WebGL.
---

# Optical and Fantasy Materials

Use when implementing `@starlight/materials`, React Three Fiber `MeshPhysicalMaterial`, or Blender shaders for the 15-material Starlight Material Atlas.

## Material Classes

1. **Optical & Transmissive (`Optical Glass`, `Spectral Glass`, `Mana Crystal`, `Dragonheart`):**
   - Set physical IOR (`1.52` crown glass, `1.55` crystal quartz, `1.72` mineral core), `transmission`, and `thickness` for Beer-Lambert depth attenuation.
   - Web delivery must route through `@starlight/materials` `GlassSurface` so WebGL refraction only mounts above 900px and under the 8 ms median 12-frame probe.
2. **Forged & Anisotropic Metals (`Dragonsteel`, `Satin Titanium`, `Champagne Alloy`, `Runic Gold`):**
   - Differentiate specular bands with anisotropic brushing or layered Damascus roughness masks (`0.24` bright steel vs `0.48` acid-etched dark steel).
3. **Tactile Collector Surfaces (`Embossed Leather`, `Archival Parchment`, `Gilded Paper`):**
   - Pair high roughness (`0.54` calfskin, `0.84` rag paper) with sharp metallic masks (`0.99` metalness, `0.14` to `0.18` roughness) for 24k stamped foil and gilded block edges.

## Non-Negotiables

- Maximum one active GPU surface per page.
- Never type raw color hex literals inside `@starlight/materials` component code; consume `DESIGN.md` tokens only.
- Ship an intentional CSS and static WebP still for `prefers-reduced-motion` and `prefers-reduced-transparency`.
