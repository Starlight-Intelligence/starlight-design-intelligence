# starlight-design-intelligence — Skills

<!-- STARLIGHT-REPO-CONTRACT:START -->
## Starlight repository contract

Contract: `starlight.repo_profile.v2` · Team: `frankx-product-revenue-team` · Priority: `tier-0`
### Required routing

- Team profile: `frankx-product-revenue-team`
- Skills:
  - `ambition`
  - `world-class-web-release`
  - `brand-strategy-to-identity`
  - `brand-constitution`
  - `visual-research-and-direction`
  - `logo-system`
  - `font-licensing-gate`
  - `anti-slop-frontend`
  - `design-audit`
  - `design-system-extractor`
  - `editorial-articulation`
  - `design-editorial-experience`
  - `review-character-continuity`
  - `edit-multimedia-edition`
  - `typography-art-direction`
  - `motion-and-interaction`
  - `conversion-clarity`
  - `landing-page-polish`
  - `product-ui-polish`
  - `frank-brand-editor` (editorial contract gate for public copy)
  - `design-character-lineage` (proposed character and visual-family design)
  - `compose-agent-identity` (linked role, character, values and personality contracts)
  - `design-companion-journey` (AI companion states and useful product journeys)
  - `visualize-agent-team` (typed role, skill, playbook and connector views)
  - `bind-character-runtime` (existing-infrastructure integration handoff)
  - `review-living-design` (identity, utility and evidence review)
- Plugins:
  - `product-design`
  - `motion-design-studio` when a real installable adapter is available
- Tools:
  - `github`
  - `vercel`
  - `browser`
  - `figma` when a design file is the selected target
  - `visual-intelligence` when generated or external assets are used

External skills such as UI UX Pro Max, Impeccable, Anthropic `frontend-design`,
Taste Skill, Emil Kowalski's interaction skill, and Vercel Web Interface
Guidelines are specialist accelerators. They do not replace the selected brand
pack, the owning product repository, rights evidence, or the release contract.

Actual skills live under `skills/<name>/SKILL.md`. This file is an inventory; do not create a root `skill.md`.
<!-- STARLIGHT-REPO-CONTRACT:END -->

## Publications

| Task | Skill | Required evidence |
| --- | --- | --- |
| Executive brief, research report, executive deck or handout in PDF, PPTX, DOCX and HTML | `editorial-foundry` ([skill](skills/editorial-foundry/SKILL.md)) | Clean `foundry check`, `receipt.json`, every page opened, independent review or a stated gap ([gate](evals/editorial-foundry-gate.md)) |

## Frontier experience routing

Use an owning repository's kernel pin. In a design-kernel checkout,
`node scripts/design-toolkit.mjs read <stage> <full-kernel-commit>` returns
the [constitution](portfolio/frontier-experience-constitution.md), the selected
skill and the [review contract](evals/frontier-experience-review.md) with
their Git revision, bytes as UTF-8 and SHA-256. Read the instructions, then
resolve the owning project, brand and referenced private authorities. The command
only demonstrates a local source read. Record host/session and actual adapter
results separately. Installed packages without Git can open the same relative
paths from the package and verify their package source receipt.

| Stage | Reusable skill | Required evidence |
| --- | --- | --- |
| `visual-design` | [Design orchestrator](skills/design-orchestrator/SKILL.md) | Real user journey, owning design system and rendered result |
| `product-journey` | [Product UI polish](skills/product-ui-polish/SKILL.md) | Chosen interaction, exercised customer task and observed output, operation and recovery evidence when applicable |
| `editorial-experience` | [Design editorial experience](skills/design-editorial-experience/SKILL.md) | Source passage, editable draft and reader preview |
| `character-consistency` | [Review character continuity](skills/review-character-continuity/SKILL.md) | Exact master, scoped decision, verified input bytes and derivative comparison |
| `multimedia-production` | [Edit multimedia edition](skills/edit-multimedia-edition/SKILL.md) | Versioned export, playback or crop inspection, rights and destination |
| `interface-review` | [Browser verification](skills/browser-verify/SKILL.md) | Responsive captures, exercised task, recovery and independent verdict |

For major new experiences, use the existing `ambition` skill to size the journey and the [design decision preflight](playbooks/design-decision.md) to select the direction before implementation.

## Integrated specialist adapters

- `design-orchestrator`
- `design-factory` (brief to reviewed candidate: three directions, deterministic gate, render, adversarial critique, prompt-to-ui-kit handoff)
- `taste-studio`
- `impeccable-studio`
- `browser-verify`
- `design-reference-selector`
- `image-to-threejs`

Read `playbooks/design-skill-integration.md` for source pins, invocation, runtime
dependencies and candidate-release boundaries. External snapshots remain
subordinate to the selected brand pack and canonical release contract.

## Skill spine

- `spec-spine`: the only spec entry point; acceptance criteria a stranger can check
- `outside-judge`: the only authority on done; rung 1 (reading the diff) is not evidence
- `agent-loop`: PLAN -> BUILD -> VERIFY -> RECORD with a state file at `.loop/<slug>.md`
- `pstack`: router for the vendored `cursor/plugins/pstack` set; bodies read on demand
- `agent-skills`: router for the vendored `addyosmani/agent-skills` 0.6.19 set; bodies read on demand

`ambition` sizes the work before any work starts. Read these on demand, never inlined.

## InfoGenius orchestrator

- `infogenius`: one orchestration skill for sourced infographics, diagrams, data visuals and lesson visuals (Brief to Receipt, two concept directions, deterministic exact text, casting resolver, independent critique). Overlapping variants stay in place; see `skills/infogenius/references/migration.md`. Benchmarks: `benchmarks/infogenius/`.

## Specialist Digital Product & Funnel Skills

- `digital-product-funnel-designer`: Refero-backed conversion funnel archetypes, two-pane pack inspectors, value-first lead magnets, and voice-gated digital product packaging (`playbooks/refero-funnel-atlas.md` + `playbooks/lead-magnets-and-products-design/INDEX.md`).
- `google-flow-multimodal-studio`: BrowserOS Neo Google Flow steering, stills-first Omni 1.2 / Veo 3.1 promotion, 30-point visual QA, Cloudflare R2 `vis-media` manifests, and domain visual slot mapping (`playbooks/google-flow-production-os.md`).
- `sis-brand-messaging`: Apply Starlight Intelligence's brand constitution and candidate AI teammates messaging contract (`brand-packs/sis/TEAMMATES-POSITIONING.md`, `brand-packs/sis/messaging.contract.json`).
