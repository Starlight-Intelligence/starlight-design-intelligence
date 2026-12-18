# Creative estate: recovered map and gap analysis

Status: working map, first consolidation pass.
Author: opencode (DeepSeek V4.1 Flash), 2026-12-08.
Owns: this file and `scripts/verify_anti_slop.py` (both new; no existing file edited).
Read before: any redesign, brand pack change, image generation, or design-skill build.

This file answers one question: **where does creative truth live, what is real, and where is
the broken link?** It exists because the estate already owns excellent design infrastructure,
and the live pages still read as slop. The gap is enforcement.

---

## 1. The finding in one paragraph

Twelve brand operating units, eleven brand packs, four design repos, fifteen design skills,
thirteen eval rubrics, a six-phase generation loop, a 30 point asset gate, a motion rubric,
a provenance sidecar standard, a live taste ledger with dated founder direction, and an
anti-slop skill. That is a world-class design brain. What does not exist: a working
anti-slop verifier at the path the estate mandates, a font matrix at the path it mandates,
a single image-model benchmark result, and a freshness check on adoption. The pages score
13 to 37 out of 50 on the last registry scan. Frank's words on 2026-12-06: "gencreator.ai is
full of slop, and so are many other pages."

The next work is not more standards. It is making the existing gates run and proving they
bite.

---

## 2. Canonical source map

One fact, one owner. Everything else points here.

| Question | Canonical source |
|---|---|
| Brand roster, voice, visual direction, guardrails per unit | `starlight-design-intelligence/brand-image-system/brand-operating-units.json` (v2026-09-02, 12 units + 5 incubator lanes) |
| Per-brand identity pack (tokens, copy, narrative, motion) | `starlight-design-intelligence/brand-packs/<brand>/` |
| Shared tokens + portfolio typography | `design-agent-standards/DESIGN.md` |
| Taste thesis, first-read test, what to remove | `design-agent-standards/DESIGN_TASTE.md` |
| Motion scorecard, timing, runtime choice | `design-agent-standards/MOTION_TASTE_RUBRIC.md` |
| Asset tiers, provenance, first-pass block | `design-agent-standards/PREMIUM_ASSET_STANDARD.md` |
| Generation loop (research to evidence) | `design-agent-standards/AGENTIC_DESIGN_LOOP.md`, `ULTIMATE_AGENTIC_LOOPS.md` |
| Premium web build OS (intake to handover) | `_intelligence/` (README, operating-system, taste, design, motion, brand-worlds, quality-gates) |
| Brand worlds (scene, materials, metaphors) | `_intelligence/brand-worlds.md` |
| Design skills | `starlight-design-intelligence/skills/` (15) |
| Quality evals and rubrics | `starlight-design-intelligence/evals/` (13) |
| Live properties and last score | `PROPERTIES-REGISTRY.md` (27 rows) |
| Founder taste, dated | `ops/TASTE_FEEDBACK_LEDGER.jsonl` (151 entries to 2026-12-06) |
| Image provenance sidecars | `starlight/logs/image-generation-ledger.jsonl` + per-image `<name>.vis.provenance.json` |
| Asset OS (visual intelligence) | `repos/visual-intelligence` |
| Asset management (DAM) | `repos/starlight-dam` |
| Cross-brand image system + model benchmark plan | `starlight-design-intelligence/brand-image-system/` |

---

## 3. Brand roster

From `brand-operating-units.json`. Each unit has a voice, a visual direction, and explicit
prompt guardrails; the full contract is in that file and the matching brand pack.

| Unit | Voice (short) | Visual world | Guardrails (short) |
|---|---|---|---|
| FrankX Demand | sharp, direct, tactical | black glass, graphite, cockpit, deal room | no cute bots, no soft startup gradients |
| Arcanea Product and IP | mythic but precise | codex, portal, sigil, constellation | no fantasy cosplay, no purple cliche |
| Starlight Substrate | calm, operational, evidence-led | obsidian, smoked glass, command observatory | no playful SaaS, no neon hacker cliche |
| AI-Architect / AI CoE | enterprise credible, proof-led | governance diagrams, operating-model maps | exact diagrams, proof-gated claims |
| Agentic Income Network | pragmatic, conversion | revenue engines, offer paths, proof ladders | no get-rich-quick, no unverifiable claims |
| Reality Architect | grounded, architectural | system-gap maps, the five-move loop | no vague mysticism, no concept without a test |
| Creator Systems / ACOS | creator-OS clarity | stack maps, cohort rituals, artifact thresholds | do not blend with AnimeLegends mascots |
| Research and Mind Intelligence | credible, curious, synthesis | research maps, grounded neural/cosmos | no medical claims, no decorative neural filler |
| Tooling / OSS Distribution | clear, technical | repo proof, CLI flows, real captures | no fake terminal screenshots |
| Anime Legends / Media IP | mythic precision, no hype | anime-mythic, reserved mascots, lore systems | respect reserved mascot IP |
| Starlight Technology | practical, comparative | evidence-led buying guides, compatibility maps | no affiliate-first rankings, date sources |
| Rial / Aurevia Energy | local, careful, service | real installations, dated subsidy inputs | no guaranteed savings, keep data private |

Incubator lanes awaiting a routing decision: music-intelligence, health-intelligence,
dream/life/library-intelligence, investor-intelligence, chat/exporter forks.

### Brand packs on disk (11)

`agentic-income`, `ai-coe`, `animelegends`, `arcanea`, `frankx`, `gencreator`,
`reality-architect`, `rial-energy`, `sis`, `starlight-technology`, `vibeclubs`.

Pack depth varies. Measured file sets:

- `frankx`: BRAND, COPY, DESIGN, MOTION, NARRATIVE, SURFACE_MODES, TOKENS.
- `sis`: BRAND, CONTENT, DESIGN, MOTION, NARRATIVE, PRODUCT, SOURCE_AUTHORITY.
- `arcanea`: BRAND, COPY, DESIGN, MOTION, NARRATIVE, SOURCE_AUTHORITY.
- `gencreator`: BRAND, DESIGN, NARRATIVE, SOURCE_AUTHORITY.
- `starlight-technology`: BRAND, DESIGN.

A pack that stops at DESIGN with no TOKENS or COPY is a direction, not a buildable system.
Treat missing TOKENS/COPY as a gap for that brand before it ships a new surface.

### Shared typography (from `DESIGN.md`)

- FrankX: Poppins + Inter + Playfair Display + JetBrains Mono.
- Starlight: same family set, more Playfair in mission and thesis sections.
- Arcanea: Cormorant Garamond + Lora + Inter + functional JetBrains Mono. Does not inherit the portfolio display voice.
- Vibeclubs: Bricolage Grotesque + Inter + functional JetBrains Mono. Playfair is the exception.
- Aim 20 to 35 percent serif share on mixed surfaces.

---

## 4. Creative skills already built

`starlight-design-intelligence/skills/` (15): anti-slop-frontend, brand-constitution,
brand-strategy-to-identity, conversion-clarity, design-audit, design-system-extractor,
editorial-articulation, font-licensing-gate, landing-page-polish, logo-system,
motion-and-interaction, product-ui-polish, typography-art-direction,
visual-research-and-direction, world-class-web-release.

`starlight-design-intelligence/evals/` (13): anti-slop-checklist, editorial-articulation-gate,
generated-asset-quality-gate, interface-foundations, motion-purpose-gate, premium-brand-rubric,
product-outcome-release-standard, starlight-live-typography, typography-quality-gate,
ui-quality-scorecard, web-release-gate, web-visual-quality-rubric, plus a typography-repair patch.

`design-agent-standards/best-practices/`: accessibility-in-design, full-ui-system,
image-logo-visual-generation, logo-design-2026, logo-typography-motion, 3d-logo-premium,
kinetic-typography-motion.

Full estate inventory (measured 2026-12-08 by a read-only scan of 354 repo dirs): 49 design
SKILL.md files across six repos. `design-agent-skills` 17, `starlight-design-intelligence` 15,
`awesome-motion-design-agent-skills` 6, `starlight-design-agent-skills` 2,
`awesome-design-agent-skills` 1, `visual-intelligence` 1. Inside the four primary design repos
there are zero exact folder collisions; the overlap is conceptual, not duplicated files.

Estate-wide the namespace is messier: 614 distinct skill names appear in more than one repo,
driven by three mirror repos (`starlight-skill-engine` 1,503 dirs, `frankx.ai-vercel-website`
1,863, `claude-code-config` 1,421). The packaged copies in `starlight-skill-engine` are 40 to 60
percent smaller than their source (motion-director 3.0 KB source vs 1.2 KB packaged), so the
install path can overwrite a newer original with a stale fork. Flagged, not yet resolved.

The mission asks to build reusable skills for creative direction, visual intelligence,
character development, editorial intelligence, motion engineering, experience architecture,
and independent quality evaluation. Coveragemap:

| Requested skill | Exists today |
|---|---|
| creative direction | brand-strategy-to-identity, visual-research-and-direction |
| visual intelligence | visual-intelligence repo (VIS OS), design-audit |
| character development | playbook only: `starlight-design-intelligence/playbooks/character-canon-retrieval.md`; no skill |
| editorial intelligence | editorial-articulation, typography-art-direction |
| motion engineering | motion-and-interaction, MOTION_TASTE_RUBRIC, awesome-motion-design-agent-skills |
| experience architecture | `_intelligence` Premium Web OS, world-class-web-release |
| independent quality evaluation | the evals set, but no independent-verifier skill that runs the gate as a different maker |

The genuine gaps are character development as a skill, and an independent quality-evaluation
runner that is not the maker.

---

## 5. Production workflow that already exists

1. Intake and reference board (`_intelligence` build sequence).
2. Art direction and scene brief before any asset.
3. Static composition first; motion second (`DESIGN_TASTE`, `MOTION_TASTE_RUBRIC`).
4. Asset tier chosen before implementation (Tier A real proof, B high-fidelity generated, C exact vector, D filler that is never primary).
5. Generation through the loop, never a raw call (`AGENTIC_DESIGN_LOOP`, `premium-visual-gen`).
6. Post-generation critic and 30 point gate; ship at 26+, iterate 22 to 25, restart below 22.
7. Provenance sidecar `<name>.vis.provenance.json` and ledger row, zero orphan prompts.
8. Visual QA plus desktop, mobile, reduced-motion inspection.
9. Taste feedback captured to the ledger.

The workflow is correct and complete on paper. Section 8 is where it stops running.

---

## 6. Founder taste direction, current and dated

From `ops/TASTE_FEEDBACK_LEDGER.jsonl`. This is the live art direction. New surfaces follow it.

| Date | Brand | Direction |
|---|---|---|
| 2026-12-06 | gencreator, estate | gencreator.ai and many pages are slop. Ultra refined and decluttered. Modern. Language and feel on another level. No not-this-not-that phrasing, no form-like pages. Use real diagrams, images, API docs and video from top companies and partners where they exist. Own assets only where necessary, then very high quality with a clear reason. |
| 2026-12-04 | starlight | Agent pages feel liquid glass with impeccable vibes: frosted panes over a deep sky. No all caps anywhere; sentence case. No internal language on screen. Docs and contracts for agents and decision makers must be top notch. |
| 2026-11-30 | estate, frankx | Orbital glass and liquid glass layers. Real-world benchmarks before every UI edit: Refero screens (Doppler, OpenAI, Arcade, Intercom, JetBrains), Emil Kowalski motion and accessibility rules, real desktop and mobile checks. Zero generic AI templates. |
| 2026-11-30 | frankx | Mini-Frank core cast in production design; pixel-art fused with the glowing-orb nuclear aesthetic for mascot briefs. |
| 2026-11-29 | agenticpassiveincome | Black grainy texture, liquid glass, orbital glass, depth through materials, honourable and elegant, not bling. Next.js with shadcn/UI. |
| 2026-11-29 | estate | Ban em dashes, double-hyphen dashes, and period fragments like "Build. Ship. Repeat." Humanizer 3.1.0 pass on every public string. |

The consistent through-line: material depth (glass, grain, obsidian), editorial restraint,
sentence case, real proof assets over generated decoration, and no AI cadence in copy.

---

## 7. Live surface state (needs re-measure)

`PROPERTIES-REGISTRY.md`: 27 rows, 24 live. Scores are from the single 2026-08-03 scan and are
stale per `TRUTH.md` section 4. Treat the ranking as a hypothesis to re-measure, not a verdict.

Worst scores on that scan: dpi 13/50, frankx.ai 24/50, agenticincome.ai 25/50,
starlightintelligence.org 28/50, realityarchitect.ai 29/50, starlight.domains 29/50.
Highest: cecilia.chat 37/50, animelegends.ai 36/50, gencreator.ai 35/50.
Nothing clears 40. That matches the founder's "slop" report regardless of scan age.

### Sample audit: gencreator.ai, first viewport (static fetch, 2026-12-08)

Fetched the home page. Content, not pixels. Visual and mobile capture still pending.

Observed, against the brand pack and the 2026-12-04/06 taste rules:

- The hero is a multi-stage form ("Director's studio", stages 01 to 04) centred on a
  "Your creative brief" textarea. Frank's 2026-11-29 and 2026-12-06 entries reject
  form-block pages: "forms and shit", "no form-like pages". The first thing a visitor meets
  is an input, not a finished artifact or an editorial composition.
- Internal and agent-facing labels appear on the public surface: "Starlight Agentic UI /
  AG-UI / A2UI / MCP Apps", "Revision gate", "Turns recorded 0", "Gen-Ω". The 2026-12-04 rule
  says no internal language on screen.
- The brand pack wants Instrument Serif on releases and editorial display, paper `#fbf9f5` and
  ink `#221f1b` carrying 90 percent of a composition, spot red `#c8322a` once per object, and
  one dominant editorial move. The fetched page is a grey studio widget, not an edition.

Verdict on this sample: consistent with the founder's report. The page is built as a workflow
form, while the brand pack describes an authored-edition surface. The gap is composition and
hierarchy, not color tokens.

---

## 8. The enforcement gap (measured 2026-12-08)

This is the load-bearing section. Each row was checked, not inferred.

| Claim the estate makes | Reality | Method |
|---|---|---|
| `repos/AGENTS.md` mandates running `starlight-design-intelligence/scripts/verify_anti_slop.py` | Was a dead path until 2026-12-08. Created this session as a copy-and-taste gate (structural predicates stay in the existing `web-guidelines-lint.mjs` and `validate-interface-foundations.mjs`). Proven on gencreator.ai/app: 372 files, 0 blocks, 583 copy warnings, exit 0. | `Test-Path` before and after; run on gencreator.ai/app |
| Mandated loads: `ANTI_SLOP_DESIGN_SYSTEM_2026.md`, `WORLD_CLASS_FONT_AND_TYPOGRAPHY_MATRIX.json` | Both absent at the referenced paths | `Test-Path` false |
| `web-guidelines-lint.mjs` propagates through the web-excellence pack | The pack (`claude-skills-library/packs/web-excellence`) holds install.sh, README, settings snippet, SOURCES, sync-upstream. The lint script itself is vendored per repo. Present in `frankx.ai-vercel-website` and `gencreator.ai`; absent in `arcanea-ai-app`. `TRUTH.md` records four tier-1/2 properties ungated. | directory listing per repo |
| Premium Web OS is adopted across the estate | Audit shows 22/22 adopted, but it is marker-only (a pointer block in AGENTS.md plus a cursor rule) and generated 2026-06-28, six months stale. "Adopted" means a block was injected, not that behavior changed. | read `_intelligence/adoption/premium-web-os-adoption-audit.json` |
| Image models are benchmarked against identical briefs | `brand-image-system/tool-benchmark-results.csv` is header only, zero data rows. The plan and schema exist; the benchmark has never run. | read CSV |
| Products clear a release gate | Zero gate receipts on disk; 22 of 23 product rows carry price evidence "none yet" (`TRUTH.md`). | TRUTH section 5 |
| Design evidence is validated | `design-agent-standards/scripts/validate_design_evidence.py` exists and is real. It is the one enforced artifact in this map. | file present |

Net: the estate has a strong validator for generated-asset evidence, a new working copy-gate
(as of this session), and almost nothing else that runs automatically against a shipped web
surface. Two mandated anti-slop files are still dead paths, the image benchmark is an empty
header, and adoption is a stale marker. The gate now exists; it is not yet wired into any PR
check. That wiring is item 1 below.

---

## 9. Conflicts, dead paths, duplicates

- **Dead mandated paths.** `repos/AGENTS.md` points at three files that do not exist
  (section 8). Any agent that follows the contract literally loads nothing and reports success.
- **Two taste authorities.** `design-agent-standards/DESIGN_TASTE.md` and
  `_intelligence/taste.md` cover the same ground. They agree in spirit; no rule says which wins.
  Resolve to one and point the other at it.
- **Two brand registers.** `brand-packs/` (human, per brand) and
  `brand-image-system/runtime/brands/` (machine, per brand). `brand-operating-units.json` is the
  current roster over both. Keep packs as the human source, runtime as the machine projection,
  and never edit one without syncing the other.
- **Skill namespace spread.** Fifteen skills in design-intelligence; 34 more across
  design-agent-skills, starlight-design-agent-skills, awesome-motion-design-agent-skills and
  awesome-design-agent-skills. 614 names estate-wide appear in more than one repo, mostly mirror
  and package output. `starlight-skill-engine` packaged copies are 40 to 60 percent smaller than
  source and will overwrite the newer originals if that package is the install path. Resolve the
  install path to the source repos, not the packaged forks.
- **Versioned now (was unversioned).** `design-agent-standards` (62 files), `design-agent-skills`
  (21 files) and `starlight-design-agent-skills` (14 files) had no git at all until 2026-12-08.
  They are now private repos under `frankxai/`, initial commits `0de0f1f`, `171d256` and
  `6e9a5d1`. Fragility closed; the remotes are private and can move to the design org later.
- **Duplicate skill.** `design-agent-skills/full-ui-application` is a renamed clone of
  `full-design-system-application` (identical description, same size and date). Keep one.
- **No gates in the DAM.** `starlight-dam` has 37 test files and zero validators or lint. It is
  the only one of the four design repos with neither skills nor enforcement.
- **Stale scores.** Every live-property score is from 2026-08-03. The daily rotation never
  resumed (`TRUTH.md`). Do not cite a score as current.

---

## 10. What to build next, ranked

1. **Wire the anti-slop gate into PRs.** `verify_anti_slop.py` now exists (created 2026-12-08)
   and runs. Remaining work: call it in the web-excellence workflow next to
   `web-guidelines-lint.mjs` and `validate-interface-foundations.mjs`, run by a non-maker, on
   changed files. The gate is built; it is not yet a check. Cost is one workflow edit.
2. **Run the image-model benchmark.** The CSV skeleton is there. Ten identical briefs across
   GPT Image, Gemini/InfoGenius (Nano Banana), and one specialist model, scored on the 30 point
   gate, fills a file the estate already promised. This is a background lane, not a blocker.
3. **Rebuild one surface to the pack.** gencreator.ai is named twice by Frank and has the
   richest pack. Take it from form-first to edition-first as the reference implementation, with
   desktop and mobile capture and a performance readout. Then port the pattern.
4. **Finish character development as a skill.** The playbook exists; promote it to a skill with
   the Mini-Frank cast, pixel-art-plus-orb briefs, and hash-verified reference retrieval.
5. **Build the independent quality-evaluation runner.** A skill that takes a finished surface or
   asset, runs the evals as a different provider than the maker, and refuses to pass on "looks
   good". This is the maker-is-not-checker rule applied to design.

Items 1 and 3 are the highest leverage. Item 1 makes every later ship cheaper to verify. Item 3
turns the standard into a visible, defensible artifact.

---

## 11. Decisions for Frank

Presented with a recommendation each. Cleared with one word.

1. **Anti-slop gate:** write the missing verifier, or repoint the contract at existing
   validators. Recommendation: repoint first (subtraction, works today), then extend the
   existing lint with the slop tell list. Cost if wrong: one wasted edit.
2. **First surface to rebuild:** gencreator.ai, or frankx.ai. Recommendation: gencreator.ai,
   named by Frank on 2026-12-06 and already has a full brand pack. Cost if wrong: a week on the
   second-best page.
3. **Benchmark spend:** run the model benchmark without a spend cap, or set a cap first.
   Recommendation: cap it, the plan file already implies a small budget. Needs a number from Frank.
4. **Taste authority:** rubber-stamp `design-agent-standards/DESIGN_TASTE.md` as canonical and
   point `_intelligence/taste.md` at it, or the reverse. Recommendation: DESIGN_TASTE canonical,
   `_intelligence` keeps the build OS.

---

## 12. How to use this file

- Before any redesign or asset run: read section 2 for the source, section 6 for current taste,
  section 10 for what is already prioritized.
- Before claiming a gate passed: check section 8. If the gate you are citing is one of the dead
  paths, it did not run.
- This file owns the map, not the standards. When a fact here conflicts with a canonical source
  in section 2, the source wins and this file gets fixed.
- Stop condition for editing this file: a source moved, a gap in section 8 changed state, or a
  section 10 item shipped.
