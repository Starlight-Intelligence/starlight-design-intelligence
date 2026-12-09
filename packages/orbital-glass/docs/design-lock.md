# Orbital Glass v1 design lock

Committed verbatim from the task brief. Every file in this package obeys it; `scripts/lint.mjs` enforces the checkable parts.

DESIGN LOCK (commit verbatim as packages/orbital-glass/docs/design-lock.md, then obey it):
- Colors: ink #070a10, panel #0d1119, paper #efede7, ivory #ede6d8, gold #c9a15c, gold-bright #f0c87e, gold-deep #765a31, cyan #82d8e6, cyan-deep #1f6a77, signal-red #d86b63, star-core #fbf6eb, starlight #e8c98c. No other hues, no purple/emerald gradients.
- Type: Instrument Sans (UI), Instrument Serif italic (display accents only), IBM Plex Mono (data, receipts). Sentence case.
- Shape: square corners by default; radius 24 on glass panels, 12 on controls sitting on glass.
- Glass: rgba(13,17,25,.72), backdrop blur 18px, saturate 115%, rim light rgba(251,246,235,.34) on the top edge only. At most two glass surfaces per screen, never nested. Solid fallback when backdrop-filter is unsupported.
- Grain: feTurbulence at 0.025 opacity on faces, 0.2 in scenes.
- Motion tokens: 120, 220, 360, 640, 1800 ms; ease-out for entry, no bounce springs. Motion is directed, not decorative: every animation names its job. Full prefers-reduced-motion path. Stars may move only on scroll or interaction, never idle twinkle loops.
- Reject: Fraunces/Geist, cursor spotlights, emoji in UI, generic card grids, stock SaaS hero layouts.
