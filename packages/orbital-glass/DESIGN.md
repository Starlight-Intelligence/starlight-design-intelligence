# Orbital Glass v1

Orbital Glass is the design system every Starlight Intelligence product page and artifact uses. Starlight is calm operational intelligence: the work is evidence, and the interface's job is to make that evidence easy to inspect. The locked rules are in [docs/design-lock.md](docs/design-lock.md). This file explains them and adds the judgement the lint cannot check.

## Principles

1. **Evidence before atmosphere.** Every screen leads with a number, a record or a decision. The star field and glass exist to give that evidence depth, never to stand in for it. A page with nothing to inspect does not get glass.
2. **One light source.** Light comes from above. Glass gets a single rim light on its top edge, and nothing else glows. Gold marks the one thing to act on. Cyan marks what is live. Signal red marks what failed.
3. **Square by default, rounded only on glass.** Solid surfaces and controls have square corners, which read as instruments. Glass panels take radius 24 and the controls sitting on them take 12, so a rounded corner always means "this is on glass".
4. **Glass is scarce.** At most two glass surfaces per screen, never nested, and only over a scene (ink with stars). Never over faces, text or content that scrolls under it. Glass that sits over everything stops meaning anything.
5. **Motion is directed.** Every animation states its job in a comment beside it: acknowledge, arrive, swap, reveal, or follow scroll. Nothing moves while the reader is still. Under reduced motion every move becomes a cut and the state change stays.
6. **Type has three jobs.** Instrument Sans does the work. IBM Plex Mono carries every number, identifier and receipt so figures line up and read as data. Instrument Serif italic appears only as a short accent phrase inside a heading, at most once per heading.

## Do and don't

| Do | Don't |
|---|---|
| Lead a screen with one hero line that states the real situation ("Forty-two of forty-eight frames, accounted for.") | Use a centred stock hero with two buttons and an illustration |
| Use gold for the single primary action in a region | Put two gold buttons side by side |
| Put figures, seeds, costs and hashes in Plex Mono with tabular numerals | Set prices in the UI face, where columns will not align |
| Use the serif italic for two or three words of a heading | Set a whole heading, a paragraph or a button in the serif |
| Write sentence case everywhere, including table headers and pills | Use Title Case or uppercase labels |
| Use the contact sheet, ladder and ledger patterns for collections | Fall back to a generic grid of rounded cards with shadows |
| Show state with a dot, a word and a colour together | Use colour alone, or emoji, to carry state |
| Let stars and the trajectory move with scroll | Twinkle stars on a timer, or follow the cursor with a spotlight |
| Fall back to solid panel when backdrop-filter or transparency is unavailable | Let glass silently become an unreadable transparent box |
| Use only the twelve palette colours, mixing with `color-mix` for tints | Introduce a new hue, or any purple or emerald gradient |
| Ship Instrument Sans, Instrument Serif and IBM Plex Mono from `fonts/` | Use Fraunces, Geist or Inter |

## Components

All ten live in `orbital-glass.css` (style) and `orbital-glass.js` (keyboard and state). Every component renders complete without script. [components.html](components.html) shows each with its states; [specimen.html](specimen.html) composes them into one studio console.

| Component | Class | Keyboard and state |
|---|---|---|
| Command bar | `.og-command` | ARIA combobox with listbox. Ctrl K, Cmd K or `/` focuses it. Up and down move, Home and End jump, Enter runs, Escape closes then clears. Emits `og:command`. |
| Glass inspector panel | `.og-inspector.og-glass` | Content swaps in place (360 ms) when the selection changes; the panel itself never moves. Sticky beside the console on desktop, stacked on mobile. |
| Button set | `.og-button` + `--primary`, `--secondary`, `--quiet`, `--danger`, `--sm`; `.og-icon-button` | 40 px target (32 px small). Hover only on fine pointers. Press moves 1 px (120 ms). Disabled keeps its label legible. |
| Input | `.og-field`, `.og-input`, `--mono` | 16 px text so iOS does not zoom. `aria-invalid="true"` shows the error line linked by `aria-describedby`. |
| Receipt card | `.og-receipt` | Paper face, Plex Mono, dotted leaders, perforated edge cut by a mask. Holds no focusable controls. |
| Status pill | `.og-pill--running`, `--approved`, `--failed`, `--queued` | Dot plus word plus colour. Queued uses a hollow dot so it reads in greyscale. |
| Metric figure | `.og-metric` | Label, mono figure, a 2 px track set by `--value` (0 to 1), a delta line. The track has a text alternative. |
| Data table | `.og-table` in `.og-table-wrap` | Sort buttons in headers set `aria-sort` and announce the change. The wrapper scrolls on its own and is focusable, so the page never scrolls sideways. |
| Toast | `.og-toast` in `[data-og-toasts]` | Polite live region. Rises 8 px over 360 ms, leaves over 220 ms. Hover or focus holds the timer. `OrbitalGlass.toast({ title, meta, tone, action })`. |
| Section header | `.og-section-header` (+ `--display` for the hero line) | Mono eyebrow with an index, sans title with one `.og-accent` serif phrase, optional action aligned right. |

Every focusable element draws the same ring: 2 px gold-bright, offset 2 px, on `:focus-visible`. `.og-is-focus` draws it statically for documentation.

## Glass

`.og-glass` is the only rule set allowed to declare `backdrop-filter` (the lint enforces this). Fill `rgba(13,17,25,.72)`, blur 18 px, saturate 115%, rim `inset 0 1px 0 rgba(251,246,235,.34)` and a soft ink shade. When `backdrop-filter` is unsupported, or the reader asks for reduced transparency, it becomes solid panel.

This is tier 1 of `GlassSurface` in [`packages/materials`](../materials/README.md): CSS glass with a designed still. Orbital Glass does not re-implement the WebGL refraction tier, the device gate or the frame budget. A React page that wants refraction wraps an `.og-glass` panel in `GlassSurface` and keeps these tokens. Known drift: `@starlight/materials` currently uses blur 24 px and saturate 135% in `.sl-glass`; the lock here says 18 px and 115%. Aligning materials is a follow-up for that package, not done in this change.

## Grain

`.og-face` adds feTurbulence noise at 0.025 opacity (panels, receipts, the table, glass). `.og-scene` adds it at 0.2 with soft-light blending (the trajectory band). The noise is an inline SVG data URI, desaturated, so it adds texture without adding a hue.

## Motion

| Token | ms | Job |
|---|---|---|
| `instant` | 120 | Acknowledge input: press depth, focus ring offset, frame selection outline |
| `quick` | 220 | Hover tint, pill state change, toast leaving, gate colour change |
| `settle` | 360 | A surface arriving: toast entry, command list opening, inspector content swap |
| `reveal` | 640 | A section entering view on scroll, once, then never again |
| `orbit` | 1800 | Settle time of the trajectory line chasing scroll, so a jump is caught up, not snapped |

Entry and response use `cubic-bezier(0.2, 0, 0, 1)`, an ease-out with no overshoot; leaving uses an ease-in. There are no springs. Stars move only as a function of scroll position: the sky shifts at a fifth of scroll speed, and the two trajectory star layers drift with scroll progress at different rates. The trajectory animation loop runs only while the drawn line has a gap to close; at rest nothing is scheduled.

Reduced motion: CSS turns every animation and transition into a 1 ms cut, reveals render visible, the sky holds still, and `orbital-glass.js` never enables the scroll track, so the trajectory renders as its finished static figure with all gates marked.

## Contrast

`node scripts/contrast.mjs` measures every pairing the components use and writes [docs/contrast.md](docs/contrast.md). All 52 gated pairings pass WCAG AA. The lowest is 3.48:1 for the control edge on ink, a non-text boundary with a 3:1 minimum. The lowest text pairing is 4.99:1, cyan-deep on ivory in the receipt. Glass over a pure star-core backdrop is reported for information: text-quiet, gold, signal red and the control edge fall below AA there. That is why glass may sit only over the star scene.

## Tokens

Source of truth: [tokens.json](tokens.json) (W3C Design Tokens format, 2025.10, colours as sRGB objects). `npm run build` generates `tokens.css` and the table below. Do not edit either by hand.

<!-- tokens:start -->
| Token | CSS | Value | Job |
|---|---|---|---|
| `color.palette.ink` | `--og-ink` | `#070a10` | Page ground for every dark screen. The darkest value; text never sits on anything darker. |
| `color.palette.panel` | `--og-panel` | `#0d1119` | Solid surface one step above ink: top bar, table body, toast, and the glass fallback. |
| `color.palette.paper` | `--og-paper` | `#efede7` | Primary text on ink and the ground of light faces such as the receipt card. |
| `color.palette.ivory` | `--og-ivory` | `#ede6d8` | Warm secondary light: receipt header band, quiet text on glass where paper would glare. |
| `color.palette.gold` | `--og-gold` | `#c9a15c` | The one action colour. Primary buttons, the selected frame, the focus ring. |
| `color.palette.gold-bright` | `--og-gold-bright` | `#f0c87e` | Gold under pressure: hover and active on primary actions, metric deltas worth noticing. |
| `color.palette.gold-deep` | `--og-gold-deep` | `#765a31` | Gold on light faces and the pressed edge of primary buttons. Never text on ink. |
| `color.palette.cyan` | `--og-cyan` | `#82d8e6` | Live system state: running, streaming, connected. Information, never decoration. |
| `color.palette.cyan-deep` | `--og-cyan-deep` | `#1f6a77` | Cyan as a fill or track behind cyan text; the ok state on light faces. |
| `color.palette.signal-red` | `--og-signal-red` | `#d86b63` | Failure, rejection and destructive intent. Used sparingly so it still means something. |
| `color.palette.star-core` | `--og-star-core` | `#fbf6eb` | The brightest point: star centres, the glass rim light, the hero line. |
| `color.palette.starlight` | `--og-starlight` | `#e8c98c` | Star halo and the scroll trajectory line. Atmosphere that carries data, not ornament. |
| `color.role.ground` | `--og-ground` | `color.palette.ink` | Page background. |
| `color.role.surface` | `--og-surface` | `color.palette.panel` | Solid raised surface. |
| `color.role.text` | `--og-text` | `color.palette.paper` | Body and UI text on ink, panel and glass. |
| `color.role.text-quiet` | `--og-text-quiet` | `rgba(237, 230, 216, 0.72)` | Labels and secondary text: ivory at 72%. Passes AA for body size on ink, panel and glass (see docs/contrast.md). |
| `color.role.control-edge` | `--og-control-edge` | `rgba(237, 230, 216, 0.42)` | The visible edge of inputs and secondary buttons: ivory at 42%, at least 3:1 against every surface it sits on. |
| `color.role.action` | `--og-action` | `color.palette.gold` | Primary action fill and selection. |
| `color.role.action-hover` | `--og-action-hover` | `color.palette.gold-bright` | Primary action hover and press. |
| `color.role.on-action` | `--og-on-action` | `color.palette.ink` | Text on a gold fill. |
| `color.role.focus` | `--og-focus` | `color.palette.gold-bright` | Focus ring. Always visible on keyboard focus, on every surface. |
| `color.role.live` | `--og-live` | `color.palette.cyan` | Running and connected state. |
| `color.role.danger` | `--og-danger` | `color.palette.signal-red` | Failed, rejected, destructive. |
| `color.role.face` | `--og-face` | `color.palette.paper` | Light face ground (receipts). |
| `color.role.on-face` | `--og-on-face` | `color.palette.ink` | Text on a light face. |
| `color.role.on-face-accent` | `--og-on-face-accent` | `color.palette.gold-deep` | Accent text on a light face. |
| `color.glass.fill` | `--og-glass-fill` | `rgba(13, 17, 25, 0.72)` | Glass tint: panel at 72%. Over ink it reads as panel; over imagery it lets 28% through. |
| `color.glass.rim` | `--og-glass-rim` | `rgba(251, 246, 235, 0.34)` | Rim light, top edge only. The single cue that a surface is glass and lit from above. |
| `color.glass.shade` | `--og-glass-shade` | `rgba(7, 10, 16, 0.5)` | The drop shade under a glass panel, so it separates from the scene without a border. |
| `color.glass.hairline` | `--og-glass-hairline` | `rgba(237, 230, 216, 0.12)` | Dividers inside surfaces and around solid controls. Never on glass edges. |
| `font.ui` | `--og-font-ui` | `"Instrument Sans", system-ui, sans-serif` | All UI text: labels, body, buttons, headings. |
| `font.accent` | `--og-font-accent` | `"Instrument Serif", serif` | Display accents only, always italic, never more than a phrase. |
| `font.data` | `--og-font-data` | `"IBM Plex Mono", ui-monospace, monospace` | Numbers, identifiers, hashes, receipts, table figures. |
| `font-size.micro` | `--og-font-size-micro` | `11px` | Mono captions: frame indices, table units. |
| `font-size.label` | `--og-font-size-label` | `13px` | Field labels, pills, table headers. |
| `font-size.body` | `--og-font-size-body` | `15px` | Default UI text. |
| `font-size.lead` | `--og-font-size-lead` | `18px` | Section lead lines. |
| `font-size.title` | `--og-font-size-title` | `24px` | Panel and section titles. |
| `font-size.figure` | `--og-font-size-figure` | `40px` | Metric figures. |
| `font-size.display` | `--og-font-size-display` | `64px` | The hero line. One per screen. |
| `space.1` | `--og-space-1` | `4px` | Icon to label. |
| `space.2` | `--og-space-2` | `8px` | Inside controls; pill padding. |
| `space.3` | `--og-space-3` | `12px` | Between related controls. |
| `space.4` | `--og-space-4` | `16px` | Mobile gutter; panel inner padding on small screens. |
| `space.6` | `--og-space-6` | `24px` | Panel inner padding. |
| `space.8` | `--og-space-8` | `32px` | Between groups inside a section. |
| `space.12` | `--og-space-12` | `48px` | Between sections. |
| `space.20` | `--og-space-20` | `80px` | Above the hero line on desktop. |
| `radius.none` | `--og-radius-none` | `0px` | Default for every surface and control. |
| `radius.glass` | `--og-radius-glass` | `24px` | Glass panels only. |
| `radius.on-glass` | `--og-radius-on-glass` | `12px` | Controls sitting on a glass panel. |
| `glass.blur` | `--og-glass-blur` | `18px` | Backdrop blur radius of glass. |
| `glass.saturate` | `--og-glass-saturate` | `1.15` | Backdrop saturation of glass (115%). |
| `glass.max-per-screen` | `--og-glass-max-per-screen` | `2` | Glass surfaces allowed on one screen. Enforced by lint. |
| `grain.face` | `--og-grain-face` | `0.025` | feTurbulence opacity on faces: panels, receipts, table. |
| `grain.scene` | `--og-grain-scene` | `0.2` | feTurbulence opacity in scenes: the hero field and trajectory band. |
| `duration.instant` | `--og-duration-instant` | `120ms` | Acknowledge input: press depth, focus ring, toggle. |
| `duration.quick` | `--og-duration-quick` | `220ms` | Hover tint, pill state change, toast exit. |
| `duration.settle` | `--og-duration-settle` | `360ms` | A surface arriving: toast entry, inspector content swap, command list open. |
| `duration.reveal` | `--og-duration-reveal` | `640ms` | A section entering view on scroll, once. |
| `duration.orbit` | `--og-duration-orbit` | `1800ms` | The longest move: the trajectory line catching up to scroll after a jump. |
| `easing.enter` | `--og-easing-enter` | `cubic-bezier(0.2, 0, 0, 1)` | Ease-out for everything that enters or responds. No overshoot, no spring. |
| `easing.exit` | `--og-easing-exit` | `cubic-bezier(0.4, 0, 1, 1)` | Ease-in for things leaving, so they get out of the way. |
<!-- tokens:end -->
