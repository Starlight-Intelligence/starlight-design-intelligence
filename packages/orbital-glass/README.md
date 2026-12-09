# @starlight/orbital-glass

Orbital Glass v1 is the single design system for Starlight Intelligence product pages and artifacts. It is framework-free: tokens, one stylesheet, one small script, three vendored OFL font families. Rules: [docs/design-lock.md](docs/design-lock.md). Guidance: [DESIGN.md](DESIGN.md).

## Use

```html
<link rel="stylesheet" href="tokens.css">
<link rel="stylesheet" href="orbital-glass.css">
<script src="orbital-glass.js" defer></script>
```

Keep `fonts/` next to `orbital-glass.css`. Components render complete without the script. For React and Next.js, `@starlight/materials` (`packages/materials`) provides `GlassSurface`; wrap an `.og-glass` panel in it when you want the WebGL tier.

## Files

| Path | What |
|---|---|
| `tokens.json` | Source of truth, W3C Design Tokens format. Every token states its job. |
| `tokens.css` | Generated CSS custom properties (`--og-*`). |
| `orbital-glass.css` | Fonts, base, glass, grain, the ten components, the reduced-motion path. |
| `orbital-glass.js` | Command bar, sortable table, roving grid, toast, reveal, scroll progress. |
| `specimen.html` | A studio console composed from every component, plus the scroll-directed trajectory demo. |
| `components.html` | Each component with its states. |
| `scripts/` | `build-tokens.mjs`, `contrast.mjs`, `lint.mjs`, `screens.mjs`. |
| `docs/` | Design lock, contrast report, self-critique, screenshots. |

## Checks

```bash
npm run build      # tokens.json -> tokens.css and the DESIGN.md token table
npm run verify     # build check, lint, contrast, tests
npm run screens    # headless Chromium screenshots into docs/screens/
```

Lint rules: banned fonts, any other font family, hex or rgb outside the palette, more than two glass surfaces, nested glass, backdrop-filter outside `.og-glass`, motion without a reduced-motion path, infinite animations, emoji. Every rule has a fixture that must make it fail (`tests/fixtures/`).

The specimen needs HTTP to load fonts (browsers block fonts over `file://`). `scripts/screens.mjs` serves the package on loopback; for a manual look, run `python3 -m http.server` in this folder.

Fonts: Instrument Sans, Instrument Serif and IBM Plex Mono, latin subsets from Fontsource 5.3, SIL Open Font License 1.1 (licences in `fonts/`).
