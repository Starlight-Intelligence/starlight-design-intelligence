# Repository Instructions

This repo is the owned premium design-intelligence layer for FrankX, Starlight Intelligence Systems, Arcanea, and related products.

## Scope

- Own brand packs, motion language, visual identity, design-system rules, evals, and before/after examples.
- Feed installable skills/plugins, public curation repos, site redesigns, launch pages, product UI, and visual QA.
- Keep public curation in `awesome-design-agent-skills` and `awesome-motion-design-agent-skills`; keep day-to-day Codex invocation in plugins such as `motion-design-studio`.

## Quality Bar

- Write with taste and specificity. Avoid generic "premium, sleek, modern" unless it is translated into concrete behavior.
- Every brand rule should guide an implementer: color, type, space, motion, image, copy, interaction, and QA implications.
- Distinguish Starlight and Arcanea clearly:
  - Starlight: calm operational intelligence, trust, systems and inspectable evidence. Choose a command center only for a real monitoring or coordination task.
  - Arcanea: mythic creative intelligence, worlds, rituals, cinematic reveal, creator magic.
- Do not leak Arcanea mythic language into FrankX or enterprise Starlight surfaces unless explicitly requested.

## Public language

Before writing public copy, read `editorial/shared-editorial-standard.md` and the brand's `COPY.md`. `editorial/worldview-language.md` holds the four levels of language and the words that need evidence beside them. This repository is public, so unapproved brand lines and notes on other companies stay in the private agent configuration. Extend these files. Do not start another voice guide.

## Safety

- Do not add private memory, credentials, client secrets, unreleased deal material, or protected IP that should not be published.
- Mark internal-only strategy if a file should not be mirrored into public repos.
- Use owned or clearly licensed assets only.

## Frontier experience

For product, editorial, identity or multimedia work, read
`portfolio/frontier-experience-constitution.md` before implementation and
`evals/frontier-experience-review.md` before review. Record the resolved source
revision and apply the owning product's release checks. The [skill registry](SKILLS.md#frontier-experience-routing) provides a commit-pinned read for each production task. For interactive products, select `product-journey` and exercise the owning product’s first useful output. Use its design contract, route and authorized assets to select the interaction. Preserve the evidence gap when a test depends on unavailable customer access or a protected preview.

## Product outcome evaluation

For product-quality audits and release recommendations, read `evals/product-outcome-release-standard.md` alongside the existing web release gate. Keep availability, functional behavior, user value, design distinction and commercial sustainability as separate verdicts. Do not infer downstream enforcement from this document's presence.

## Verification

- Run placeholder scans before handoff.
- Check that brand packs can be consumed by skills/plugins without extra interpretation.
- For frontend examples, verify mobile/desktop layout, reduced motion, contrast, and asset provenance.

## Design Taste Kernel

For any site, app, landing page, dashboard, visual identity, brand, motion, media, social, or frontend task, apply the shared Design Taste Kernel before handoff:

- `skills/world-class-web-release/SKILL.md`
- `brand-packs/<brand>/`
- `evals/web-release-gate.md`
- `evals/editorial-articulation-gate.md`
- `evals/typography-quality-gate.md`
- `evals/motion-purpose-gate.md`

When motion, scroll, generated media, GIF/video, or premium polish matters, use
`skills/motion-and-interaction/SKILL.md` and verify the exported result visually.
Optional plugins may accelerate production but are not canonical dependencies.

For major experience changes, resolve the [design decision preflight](playbooks/design-decision.md) before implementation. The same contract feeds the scoped Frontier review.

## Integrated specialist routing

Use `skills/design-orchestrator/SKILL.md` to route design work through the pinned
specialist sources. Call `taste-studio`, `impeccable-studio`, `browser-verify`,
`design-reference-selector` or `image-to-threejs` for a bounded stage. Read
`playbooks/design-skill-integration.md` and verify `vendor/source-lock.json`
before executing bundled upstream scripts. Preserve brand authority and host
tool policy. Load modules by contribution; source packaging is not proof of
runtime installation, host loading, rendered quality or portfolio adoption.


## Character reference retrieval

For Mini Frank, recurring companions, mascots, agent/pet storyboards, or brand-character studies, read `playbooks/character-canon-retrieval.md` before generation. Resolve the installed private skill's index, inspect the actual image bytes, verify hashes, and preserve approved-canon versus candidate status. Record the reference revision and assets loaded; do not infer fleet adoption from this hook.

## Generated Asset Gate

Before accepting generated images, logos, posters, video stills, social crops, motion loops, or hero art, apply:

- `DESIGN_AGENT_OPERATING_SYSTEM.md`
- `evals/generated-asset-quality-gate.md`

Do not accept first-pass generated visual media unless it passes the 26/30 gate after actual export inspection. Logos are vector-first; 3D logo renders are applications, not the identity. Motion must name the hierarchy, state, causality, progress, spatial relationship, or brand memory it improves.


<!-- STARLIGHT-REPO-CONTRACT:START -->
## Starlight repository contract

Contract: `starlight.repo_profile.v2` · Team: `frankx-product-revenue-team` · Priority: `tier-0`
- Work only in assigned paths and preserve unrelated dirty files.
- Read `SYSTEM.md`, `SCHEMA.md`, and `SKILLS.md` before architectural changes.
- Use the smallest 3–5 role team and an independent verifier for release-affecting work.
- Required handoff: artifacts, checks, verifier verdict, risks, approvals, rollback, and next bounded action.
- Human-gated actions: DNS, secrets, billing, spend, migrations, destructive operations, permissions, legal/IP, brand identity, external sends, and high-risk production changes.
<!-- STARLIGHT-REPO-CONTRACT:END -->

## InfoGenius (infographics, diagrams, data visuals)

For a sourced infographic, technical diagram, data visual, lesson or deck visual, start at `skills/infogenius/SKILL.md` and load further files only as its table directs. Exact text, labels, numbers and charts are deterministic HTML/SVG. Do not generate or invent characters; casting goes through `skills/infogenius/casting/`. Maker is never the sole reviewer. Scored by `benchmarks/infogenius/RUBRIC.md` (26/30 plus hard gates). Existing skills and workflows are unchanged.

## Skill spine

Four owned skills are canonical. Read on demand, never inlined.

- `ambition` - sizes the work before any work starts.
- `spec-spine` - the only spec entry point; acceptance criteria a stranger can check.
- `outside-judge` - the only authority on done; rung 1 (reading the diff) is not evidence.
- `agent-loop` - PLAN -> BUILD -> VERIFY -> RECORD with a state file at `.loop/<slug>.md`.

Two routers index the vendored upstream sets: `pstack` for `cursor/plugins/pstack` and
`agent-skills` for `addyosmani/agent-skills` 0.6.19. Bodies are read on demand from
`C:\Users\frank\.claude\skills-vendor\` and are not copied into the repo.

Ambition raises the standard, not the permissions. Money, credentials, publish, merge and
delete stay with Frank.

## Character references

For recurring characters, resolve the exact owner, stable ID, version, rights and intended use before generation or placement. Use the [VIS retrieval contract](https://github.com/frankxai/visual-intelligence/blob/main/skills/visual-canon-retrieval/SKILL.md) and [continuity checks](https://github.com/Starlight-Intelligence/starlight-design-intelligence/blob/main/playbooks/character-canon-retrieval.md). Preserve source and attachment hashes in private receipts. Missing or conflicting originals block the character slot. Keep candidates, rejected variants and vendor guests separate from approved references.

For FrankX Mini Me, resolve `host.frank` V5 (`AST-MF-V5-SHEET`) and `mini-cast-model` as separate anchors. Retire the October host sheet even when a historical manifest verifies it. Use clear sky or steel-blue visible eyes, swept warm brown curls, full trimmed beard and black crew neck. Amsterdam governs Living Worlds styling and opaque sunglasses only. Distinguish Nilo, Brio and Riff from unnamed robots and provider mascots. Verify the actual model inputs and inspect every output crop. Reference approval never grants publication.
