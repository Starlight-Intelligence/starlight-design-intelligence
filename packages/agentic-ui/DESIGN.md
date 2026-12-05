# Starlight Agentic UI Kit (`@starlight/agentic-ui`)

Accessible, operator-grade React components grounded in `brand-packs/sis` and `brand-packs/gencreator` tokens:

- **Palette:** `#070A10` dark sky, `#EFEDE7` warm studio paper, `#C9A15C` warm gold accent, `#82D8E6` signal cyan, `#E06C5B` semantic error, `#F0C87E` focus ring.
- **Typography:** Instrument Sans for controls & readable evidence, Instrument Serif italic accents, IBM Plex Mono for hashes, model IDs, costs, and confidence bounds.
- **Protocol compatibility:** Consumes AG-UI event streams, A2UI allowlisted declarative component intents, MCP Apps `ui://` resource descriptors, and Vercel AI SDK data streams via `ag-ui-adapter.ts`.
- **Fail-closed safety:** HTML previews render strictly inside `iframe sandbox=""` (no scripts, no same-origin); missing/unrun telemetry renders explicit `Unavailable` states rather than fabricated numbers.
