---
name: collector-edition-commerce
description: Build Dragonsteel-grade hardcover and collector-edition publishing experiences featuring macro binding photography, leather/foil details, edition specs, and safe checkout handoffs.
---

# Collector Edition Commerce

Use when building Pattern 04 Collector Edition Reveals for `publishing-house`, Dragonhearts imprints, or the Author & Worldbuilder Website Kit.

## Craft & Conversion Structure

1. **Tactile Still Life First:** Lead with a high-contrast studio still life (`hero-dragonhearts-edition.webp`) showing calfskin grain, gilded block edges, brass dividers, and archival deckle parchment.
2. **Macro Craft Inspection:** Let buyers inspect close-up details of `Embossed Leather`, `Gilded Paper`, and `Archival Parchment` alongside physical binding dimensions, GSM weight, and foil stamping specs.
3. **Explicit Edition Comparison:** Present standard, signed, and slipcased collector editions side by side with clear print-run and shipping timelines.
4. **Safe Checkout Boundary:** Use hosted Stripe/Whop URLs only when configured (`NEXT_PUBLIC_CHECKOUT_*_URL`); otherwise show an explicit demo checkout boundary with zero fake payment capture.

## Anti-Patterns

- Never invent reader reviews, bestseller badges, or artificial countdown timers.
- Keep collector mode aligned with `publishing-house/IMPRINTS.md`; do not blend author imprints without approval.
