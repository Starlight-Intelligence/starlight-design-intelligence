# Optical Intelligence Kit: Brand & Material Customization Guide

Customize visual identity, typography, optical materials, and R2 asset hosting in under 15 minutes without editing component logic inside `@starlight/materials`.

---

## 1. Override Visual Identity Tokens (`app/globals.css`)

All 12 components read CSS custom properties (`--sl-color-*` and Tailwind `@theme` tokens) rather than hardcoded hex values. Override them in your app's `app/globals.css` right after `@import "@starlight/materials/styles.css";`:

```css
:root {
  --sl-color-surface: #0b0d11;
  --sl-color-primary: #0b0d11;
  --sl-color-glass-opaque: #14171e;
  --sl-color-on-surface: #f5f2eb;
  --sl-color-accent: #c87b4b;
  --sl-color-accent-bright: #e6a979;
  --sl-color-signal: #4db8c4;
}
```

Components (`Button`, `Card`, `Sheet`, `CinematicHeroStage`, `LivingDemoFrame`, `MaterialSpecimenViewer`) adapt immediately across light rigs, borders, focus rings, and hairline dividers.

---

## 2. Swap Fonts cleanly (`app/layout.tsx`)

Replace `Instrument_Sans`, `Instrument_Serif`, and `IBM_Plex_Mono` inside `app/layout.tsx` while preserving CSS variable names (`--font-instrument-sans`, `--font-instrument-serif`, `--font-plex-mono`) or remapping `--font-sans`, `--font-serif`, `--font-mono` in `@theme inline`.

---

## 3. Swap or Upgrade PBR Texture Packs (`public/assets/pbr/<slug>/`)

Each PBR specimen expects 5 tileable WebP texture channels inside its pack directory:

- `albedo.webp` (8-bit sRGB, delight shadows)
- `normal.webp` (OpenGL tangent space `+Y up`)
- `roughness.webp` (8-bit linear grayscale)
- `metalness.webp` (8-bit linear mask)
- `ao.webp` (8-bit linear crevice ambient occlusion)

Keep every web texture derivative at `<= 350 KB` (`1024x1024` WebP) and archive lossless `4096x4096` 16-bit PNG / EXR source masters inside Cloudflare R2 (`starlight-media-archive`).

---

## 4. Configure `starlight-dam` or Custom Cloudflare R2 Base URL

Set `NEXT_PUBLIC_DAM_PUBLIC_URL` in `.env.local` when streaming public assets from Cloudflare R2 (`https://media.starlightintelligence.ai`). Always keep commercial kit archives in `starlight-media-private` behind signed expiring fulfillment links.
