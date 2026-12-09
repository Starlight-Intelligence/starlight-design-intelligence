# Self-critique against the design lock

Three render rounds (the maximum allowed). Each round: `node scripts/screens.mjs roundN`, then every screenshot read against each line of the lock. Screens: `docs/screens/`.

## Round 1

| Lock line | Verdict | Evidence and action |
|---|---|---|
| Colours: twelve only, no purple or emerald | Pass | Lint `hex-palette` and `rgb-palette` clean; tints are `color-mix` of palette tokens. |
| Type: Sans UI, Serif italic accents only, Mono data, sentence case | **Fail** | Contact-sheet rebate set in uppercase ("R-0412 PROOF", "01 TO 12 OF 48", "ISO SRGB"). Fixed in round 2: sentence case. |
| Shape: square default, 24 glass, 12 on glass | **Fail** (minor) | Command options had a 6 px radius, a value the lock does not allow. Fixed before round 1 render completed (now square). Otherwise pass: header and inspector 24, controls inside them 12, everything else square. |
| Glass: fill, blur, saturate, top rim, max two, not nested, solid fallback | Pass | Header and inspector are the only two `.og-glass`; lint `glass-count` and `glass-nested` clean; `@supports not` and reduced-transparency fallbacks present. |
| Grain: 0.025 faces, 0.2 scenes | Pass | `.og-face` and `.og-scene` read the grain tokens. |
| Motion: five tokens, ease-out, no bounce, named jobs, reduced motion, no idle stars | **Fail** (visual) | Sky "halo" stars rendered as grey discs that read as UI artifacts next to headings. They did not move, but they looked broken. Fixed in round 2: halos removed. The reduced-motion trajectory renders as a finished static figure (screen confirms). |
| Reject: stock SaaS hero | **Fail** (layout) | Hero bottom-aligned against a tall metrics column left about 220 px of dead space under the header and pushed the console below the fold. Fixed in round 2: metrics moved to a three-column row under the hero line. |
| Reject: emoji, cursor spotlight, card grid, banned fonts | Pass | None present; lint clean. The contact sheet uses film rebate, mono indices and grease-pencil marks rather than rounded shadow cards. |
| Product sense (not in lock) | **Fail** | A toast was rendered on page load, covering the inspector and the mobile metrics. Fixed in round 2: toasts only follow an action; the desktop screenshot clicks Approve first. |
| Mobile 390 | **Fail** | Eyebrow broke mid-identifier ("Run r-" / "0412"); command placeholder truncated; status pill on its own row. Fixed in round 2: eyebrow items no-wrap, shorter placeholder, brand and pill share a row. |
| Data table | **Fail** | Sort glyph pointed down for ascending. Fixed in round 2. |

## Round 2

| Issue | Verdict | Action |
|---|---|---|
| Desktop viewport screenshot | **Fail** | Clicking Approve scrolled the page to the button, so the 1440 shot showed the ledger instead of the console. Fixed in round 3: scroll back to top after the click. |
| Mobile trajectory | **Fail** | Header, gate list and figure were taller than one viewport, so the figure fell outside the sticky frame. Fixed in round 3: on narrow screens the figure leads, capped at 38vh, gate descriptions hidden under 600 px, padding tightened. Added a mobile mid-scroll screenshot to prove it. |
| Shortcut hint on touch | **Fail** | "Ctrl K" still showed in the mobile emulation; `(pointer: coarse)` alone did not match. Fixed in round 3 with `(pointer: coarse), (hover: none)`; confirmed hidden in the round 3 mobile shot. |
| Glass, palette, type, shape, grain | Pass | Unchanged, lint clean. |

## Round 3 (final)

| Area | Verdict | Note |
|---|---|---|
| Desktop 1440 console | Pass | Header glass, hero line, three metrics and the top of the sheet and inspector above the fold; toast present as post-approval state. |
| Mobile 390 | Pass | Brand and pill on one row, full-width command, eyebrow wraps between items only. |
| Trajectory, desktop and mobile mid-scroll | Pass | Line drawn to the scroll point, passed gates gold, current gate cyan, ghost path ahead. |
| Reduced motion | Pass | Finished figure, all gates marked, "now" label, no sticky track. |
| Open: SVG labels on mobile | **Known issue** | Gate labels in the trajectory figure are 12 px in a 800-wide viewBox, so they render near 6 px at 390 wide. The gate list carries the same information as text, but the labels should scale. Not fixed (round limit). |
| Open: gate state at a boundary | **Known issue** | When the traveler sits exactly on a gate, the list can still mark the previous gate as current for one settle period, because the displayed progress approaches the threshold from below. Cosmetic. |
| Open: 260vh track in full-page shots | **Known issue** | Full-page screenshots show the sticky stage at progress 0 followed by empty scroll track. That is how a scroll-driven section prints; the mid-scroll shots are the real evidence. |

## Independent verifier (after round 3)

A separate reviewer agent, which had not seen this critique, read the package and attacked the lint with fixtures in a scratch directory. It confirmed `npm run verify` exit 0 and found:

| Finding | Action |
|---|---|
| Lint CLI silently exited 0 when its path contained a space (main-module check compared raw paths) | Fixed with `pathToFileURL`; test runs the CLI from a path with a space and expects exit 1. |
| Lint missed hsl, oklch, named colours and `color-mix(purple)`; `font:` shorthand; numeric iteration counts; reduced-motion satisfied by a comment; `.og-glass-alt` matching `.og-glass`; single-quoted class attributes; SMIL `repeatCount="indefinite"`; `.svg` files; JS `iterations: Infinity` | Fixed. Four new rules (`colour-function`, `radius`, `uppercase`, `motion-job`) and a regression fixture for each reproduced miss. |
| U+2713 check mark flagged as emoji | Fixed: emoji range narrowed to pictographs; test asserts a check mark passes. |
| Home and End hijacked in the command field | Fixed: they move the caret again, per the APG combobox pattern. |
| Shortcut hints A, R, X had no handler | Removed the hints rather than adding single-key shortcuts (WCAG 2.1.4). The round 3 `command-open` screenshot predates this and still shows them. |
| Hovered or focused toast never re-armed its timer | Fixed: leaving re-arms it. |
| Most transitions had no stated job | Fixed: every transition and animation now carries a `Job:` comment, enforced by the new `motion-job` rule, which immediately caught the toast exit. |
| Sort treated "1.2k" as numeric | Fixed: numeric only when every key is a plain number; text sort is numeric-aware. |
| Reduced motion enabled mid-session froze the trajectory | Fixed: it jumps to the finished figure. |

Not fixed, stated as limits of a static lint: self-scheduling `requestAnimationFrame` or recursive `setTimeout` loops, and glass injected by script, are not detected. A syntax error introduced while applying these fixes was caught by a browser smoke check; a `node --check` test now guards both scripts.
