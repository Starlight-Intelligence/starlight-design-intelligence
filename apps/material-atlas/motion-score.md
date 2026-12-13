# Motion score: Starlight Material Atlas v1

| Surface | Beat | Mechanism | Budget | Reduced motion equivalent |
|---|---|---|---|---|
| `/` Studio hub | View switcher (`Gallery` / `Spatial canvas` / `Matrix`) | Instant DOM view switch with `120ms` CSS border/background transition on interactive controls | `0 ms` JS animation cost; pure CSS state contract | Same instant view switch; active press translation removed (`translate: none`) |
| `/materials` Atlas stage | Single WebGL `GlassSurface` refraction pass | `useGlassPlan()` gates desktop `>= 900px` and runs 12-frame `gl.finish()` probe; pauses off-screen via `IntersectionObserver` | `<= 8 ms` median GPU frame cost; max 1 GPU surface on page | Drops WebGL canvas completely; renders inspected WebP poster and CSS opaque bevel panel |
| `/materials` Simulator | Degradation mode pills (`CSS tier`, `Reduced motion`, `Reduced transparency`) | Switches panel backdrop and opacity tokens immediately so teams can inspect all fallback tiers on any device | `0 ms` GPU cost in simulated fallback states | Matches `@media (prefers-reduced-motion: reduce)` and `(prefers-reduced-transparency: reduce)` |
| `/assets` Icon bench | Size & monochrome/gilded toggles (`16px`, `32px`, `64px`) | Instant inline SVG container resize and CSS color token swap | Pure vector SVG; `< 1 KB` per glyph | Static vector icon rendering |
| `/studio` Brief compiler | Live Markdown & JSON packet update | Synchronous client compilation from `@starlight/materials/catalog` | `< 1 ms` synchronous memo calculation | Instant text update, no motion |
