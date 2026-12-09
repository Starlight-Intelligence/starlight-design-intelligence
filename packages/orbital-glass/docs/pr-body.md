## Outcome and scope

This PR ships Orbital Glass v1 in `packages/orbital-glass/`. It is the framework-free design system for Starlight product pages and artifacts, built on main at f3e47c0. The candidate is df37da4. The design lock is committed verbatim at `docs/design-lock.md`, and every file obeys it. Nothing outside `packages/orbital-glass/` changed.

What shipped:

- `tokens.json` uses the W3C Design Tokens format (2025.10, sRGB colour objects). It holds 63 tokens and each one states its job. `scripts/build-tokens.mjs` generates `tokens.css` and the token table in `DESIGN.md`, and `--check` fails when either is stale.
- `DESIGN.md` covers principles, do and don't, the ten components with their keyboard behaviour, glass, grain, motion jobs, contrast, and the full token table.
- Ten components live in `orbital-glass.css` and `orbital-glass.js`, with no framework: command bar (ARIA combobox), glass inspector panel, button set, input, receipt card (mono), status pill, metric figure, data table (sortable, `aria-sort`), toast (polite live region), and section header with serif accent. Every component renders complete without script.
- `specimen.html` composes everything into a studio console. It has a hero line, a contact sheet with roving arrow-key focus, a sticky glass inspector, a cost ladder and a render ledger. It also has a scroll-directed trajectory demo: the line draws as far as you have scrolled, gates light as it passes them, and two star layers drift with scroll only. Under reduced motion it shows the finished static figure.
- `components.html` shows each component with its states.
- `scripts/lint.mjs` has 14 rules, each with a fixture that must fail. It catches banned fonts and any other font family, colours outside the palette (hex, rgb, other colour functions, named colours), more than two glass surfaces, nested glass, and backdrop-filter outside `.og-glass`. It also catches radius values other than the 0, 24 and 12 tokens, uppercase text, motion without a reduced-motion path, motion without a named job, looping animations, and emoji.
- `scripts/contrast.mjs` writes `docs/contrast.md`.
- `scripts/screens.mjs` takes headless Chromium screenshots over a loopback HTTP server. Browsers block fonts over file://.
- Fonts are Instrument Sans (400, 500, 600), Instrument Serif italic and IBM Plex Mono (400, 500). They are latin subsets from Fontsource 5.3 under SIL OFL 1.1, with the licences in `fonts/`.

Relation to `packages/materials`: Orbital Glass glass is tier 1 of `GlassSurface`, meaning CSS backdrop-filter with a designed solid still. The WebGL tier, device gate and frame budget are not duplicated. A React page wraps an `.og-glass` panel in `GlassSurface` to get refraction. One piece of known drift: `.sl-glass` in materials uses blur 24px and saturate 135%, while the lock says 18px and 115%. I did not change materials because it is outside the assigned path.

## Verification

Every command run, with its exit code:

| Command | Exit | Result |
|---|---|---|
| `npm pack @fontsource/instrument-sans @fontsource/instrument-serif @fontsource/ibm-plex-mono` (in a mktemp dir) | 0 | Font sources fetched |
| `node scripts/build-tokens.mjs` | 0 | 63 tokens written |
| `node scripts/contrast.mjs` (first run) | 1 | 4 failures, all glass over pure star-core. I reclassified those rows as informational and made it a rule, in DESIGN.md and the critique, that glass sits only over the star scene, never over faces or moving content. Glass over a scene (ink plus 8% star-core) is gated instead. |
| `node scripts/contrast.mjs` | 0 | 52 gated pairings pass, 11 informational rows |
| `node --test tests/` | 1 | Wrong invocation: node treated the directory as a module |
| `node --test tests/*.test.mjs` | 0 | 18 pass |
| `node scripts/lint.mjs` | 0 | 0 problems |
| `node scripts/screens.mjs round1` | 0 | 9 screenshots, 0 console errors |
| `node scripts/screens.mjs round2` | 0 | 9 screenshots, 0 console errors |
| `node scripts/screens.mjs round3` (run twice, the second time with full-page shots at 1x to cut repo weight) | 0 | 10 screenshots, 0 console errors |
| `node scripts/lint.mjs` after hardening | 1 | New motion-job rule caught the toast exit with no stated job. Fixed. |
| Browser smoke check (scratch script: command bar, sort, approve, toast hover) | 1 | Syntax error I introduced in `specimen.js` while applying the verifier fixes. Fixed, and a `node --check` test added. |
| Browser smoke check, rerun | 0 | 0 errors. Cost sorts descending correctly and the toast appears. |
| `npm run verify` (build check, lint, contrast, tests) | 0 | 63 tokens current, 9 files with 14 rules and 0 problems, 52 of 52 contrast pairings, 34 of 34 tests |
| `git push -u origin agent/claude/orbital-glass-system` (twice) | 0 | Pushed |

Test and lint counts: 34 tests pass and 0 fail. They cover one failing fixture per lint rule (14), nine verifier regression fixtures, the check mark false positive, the CLI run from a path with a space, the clean fixture, self-lint, the palette, the locked glass and motion values, a job for every token, generated files being current, contrast, and a parse check on both scripts. Lint covers 9 files with 14 rules and finds 0 problems.

Contrast (WCAG 2.2; full table in `docs/contrast.md`):

- Paper on ink is 16.92. Paper on glass over the scene is 15.71.
- Text-quiet (ivory at 72%) on ink is 8.40, and 8.06 on glass over the scene.
- Gold on ink is 8.24. Cyan on ink is 12.18. Signal red on ink is 5.85, and 5.43 on glass over the scene.
- Ink on a gold primary button is 8.24. Ink on the paper receipt is 16.92.
- Gold-deep on paper is 5.47. Cyan-deep on ivory is 4.99, the lowest text pairing.
- The focus ring (gold-bright) on ink is 12.52.
- The control edge (ivory at 42%) on ink is 3.48, the lowest gated pairing (non-text UI, minimum 3:1).
- Informational only: over pure star-core, text-quiet (4.21), gold (3.30), signal red (2.34) and the control edge (2.48) fall below AA. That is why glass may not sit over faces.

Screenshots in `packages/orbital-glass/docs/screens/`:

- Required viewports, all three rounds: `specimen-1440x900-round1.png`, `-round2.png`, `-round3.png`, and `specimen-390x844-round1.png`, `-round2.png`, `-round3.png`.
- Round 3 extras: `specimen-1440x900-full-round3.png`, `specimen-390x844-full-round3.png`, `specimen-1440x900-trajectory-mid-scroll-round3.png`, `specimen-390x844-trajectory-mid-scroll-round3.png`, `specimen-1440x900-reduced-motion-trajectory-round3.png`, `specimen-1440x900-command-open-round3.png`, `components-1440x900-full-round3.png`, `components-390x844-full-round3.png`.
- I deleted the full-page and extra shots from rounds 1 and 2 to bring the folder from 76 MB to 17 MB. The round 1 and 2 critique below describes what they showed.

Self-critique (full version in `docs/self-critique.md`):

- Round 1 failures, all fixed in round 2:
  - The contact-sheet rebate was uppercase, against the sentence case rule.
  - Sky halo stars rendered as grey discs that read as broken UI.
  - The hero left about 220px of dead space and pushed the console below the fold.
  - A toast showed on page load and covered the inspector.
  - On mobile, the eyebrow broke mid-identifier, the command placeholder truncated, and the status pill sat on its own row.
  - The sort glyph pointed down for ascending.
  - Command options had a 6px radius, a value outside the lock.
- Round 2 failures, all fixed in round 3:
  - Clicking Approve scrolled the desktop shot away from the console.
  - The mobile trajectory overflowed its sticky frame.
  - The Ctrl K hint still showed on touch.
- Round 3 passes on palette, type, shape, glass count, grain, reduced motion, the desktop console and mobile layout. Three issues remain, listed under what is unverified.
- Independent verifier: a separate reviewer agent, which had not seen my critique, found that the lint CLI silently passed when its path contained a space. It also found many lint false negatives, Home and End taken over in the command field, dead A, R and X shortcut hints, a toast timer that never restarted, and most transitions with no stated job. All of these are fixed, with a regression test for each lint miss.

What is unverified:

- The screenshots predate the verifier fixes. The `command-open` round 3 shot still shows the removed A, R and X hints. The other fixes are behavioural and were checked by the browser smoke script, not re-rendered, because three rounds is the cap.
- Trajectory gate labels render near 6px at 390 wide. The gate list carries the same information as text, but the labels should scale.
- At a gate boundary, the list can mark the previous gate as current for one settle period.
- `backdrop-filter` fallback and `prefers-reduced-transparency` are written but were not exercised in a browser that lacks support.
- No screen reader pass was done. The ARIA patterns were reviewed by reading the code only.
- Only Chromium was used: no Safari or Firefox, and no real touch device. The touch hint hiding was confirmed in Chromium mobile emulation only.
- Lint is static. Self-scheduling animation loops in script, and glass injected by script, are not detected.
- The commit subjects of the first five feature commits run into their trailer lines because I left out a blank line. I did not amend them, per the no-amend rule.

Publication scope: a draft only. This PR has no merge, no npm publish and no external sends. Rollback is reverting the branch, because the change is additive and touches nothing outside `packages/orbital-glass/`.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_015JZDKktETjmahK2raX55GA
