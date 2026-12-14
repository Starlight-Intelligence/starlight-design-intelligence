# Optical Intelligence Kit: Installation Guide

## 1. Install Peer Packages

```bash
pnpm add three @types/three gsap cn class-variance-authority radix-ui tw-animate-css
```

## 2. Add Components via shadcn CLI

```bash
npx shadcn@latest add @starlight/materials-styles \
  @starlight/glass-surface \
  @starlight/material-button \
  @starlight/material-card \
  @starlight/cinematic-hero-stage \
  @starlight/material-specimen-viewer \
  @starlight/living-demo-frame \
  @starlight/scroll-chapter-reveal \
  @starlight/provenance-ribbon
```

## 3. Copy PBR Maps & Verify SHA-256 Digest

Copy `apps/material-atlas/public/assets/pbr/{optical-glass,satin-titanium,obsidian}` into `public/assets/pbr/` or map `NEXT_PUBLIC_DAM_PUBLIC_URL=https://media.starlightintelligence.ai` to stream from `starlight-media-public`.

Run local DAM digest verification:

```bash
node apps/material-atlas/scripts/dam-ingest.mjs --verify-only
```

## 4. Wire Polar MoR Checkout Safely

Set `NEXT_PUBLIC_POLAR_CHECKOUT_AI_LAUNCH_KIT_URL` ONLY after Polar product approval (`https://buy.polar.sh/...`). Until every flag in `CHECKOUT-CONTRACT.json` is `true`, checkout resolvers must fall back to waitlist/preview state.

Verify checkout contract behavior:

```bash
node kits/optical-intelligence-kit/verify-checkout-contract.mjs
```
