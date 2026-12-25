# Design factory

The executable spine between a brief and a reviewed candidate.

This folder exists because the estate had doctrine for design intent (`design-agent-standards`,
`AGENTIC_DESIGN_LOOP.md`), skills that apply it (`skills/`), and a software factory that turns
issues into pull requests (`starlight-factory`). It had no runner that takes a prompt, holds three
directions to the same gate, keeps the evidence, and hands one of them to an owning repo.

It does not generate designs. It does not deploy. It decides what is allowed to move forward and
writes down why.

## The six stages

| Stage | Command | Owner | Output |
|---|---|---|---|
| 1. Brief | `init --id <slug> --brief <file>` | whoever has the job | `job.json`, `brief.md`, `variants/` |
| 2. Explore | (outside the tool) | a designer agent, Open CoDesign, v0, Figma Make, a person | 2–3 self-contained `variants/*.html` |
| 3. Audit | `audit --id <slug>` | the factory, deterministically | `audit.json`, a gate verdict |
| 4. Render | `render --id <slug>` | Playwright | `captures/<variant>-<width>.png`, `captures/index.json` |
| 5. Promote | `promote --id <slug>` | the factory | `ui_kit/<slug>/` with tokens, manifest, handoff README |
| 6. Ship | `ship --id <slug>` | the factory | `dist/<slug>/` with hashes and a receipt |

`status` prints the state; `gate` is the CI-shaped check (exit 1 when nothing passes).

Exit codes are stable: `0` ok, `1` gate or job failure, `2` usage, `3` blocked on a dependency.

## The generator contract

Any of these may produce a variant, and the factory does not care which:

- a designer agent writing HTML from the brief and the brand pack
- an Open CoDesign export (it emits real HTML/JSX, so nothing is lost)
- a v0 or Figma Make export, ported to self-contained HTML
- a person with an editor

The only requirement is the contract: **one self-contained HTML file per direction, in
`variants/`, no remote script or stylesheet.** That single constraint is what makes every generator
comparable, and it is why the audit can be honest about all of them.

`--generator <kind>` records provenance. It is not a quality claim.

## What the gate actually checks

Seventeen boolean checks over source text, in `lib/checks.mjs`. Each one names a defect the estate
has measured often enough to have written down — dead safe-area padding, the `100vh` bug, zoom
lock, ungated hover, motion with no reduced-motion path, placeholder copy, generative vocabulary.

Two severities. **Blocking** refuses the variant; **warning** is recorded and does not. The score is
`passed / total`. There is no invented rating, because a number that cannot be reproduced is not
evidence.

The gate reads source. It cannot see composition, taste, contrast ratios or whether the page looks
good. That is what stage 4 and a human are for, and the receipt says so.

## Where each layer belongs

This is the part that gets argued about, so it is written down once:

| Layer | Use it for | Do not use it for |
|---|---|---|
| `variants/*.html` | the artifact under judgement, byte-identical to what ships | a place to keep editing after the repo exists |
| localhost | exercising behavior while building | review evidence — it is not reproducible later |
| `dist/<slug>/` + `captures/` | the review bundle: source, hashes, screenshots | a deployment |
| Vercel preview | a URL a person can open on a phone | proof that the repo builds |
| Open CoDesign / v0 / Figma Make | cold start, before a repo and a design language exist | the source of truth once the repo exists |

The rule behind the table: the review artifact must be the same bytes as the shipped artifact.
Every generator that hands over a canvas instead of source inserts a translation step, and
translation is where the fidelity you paid for disappears.

## Agent routing inside a job

- **designer** (or the Open CoDesign bench) produces variants. Never more than three.
- **design-critic** reviews the winner adversarially at the exact revision, and is not the maker.
- **fixer** repairs named blocking checks. It does not get to lower the check.
- **verifier** reads the artifacts and runs the commands; it does not regenerate.

The factory sequences them and keeps the record. It never signs off on its own output.

## Estate alignment

`node factory/factory.mjs align` joins the five authorities that describe where a design lives:

- `graph/properties.graph.json` (domain, tier, repo, Vercel project, stack)
- `graph/products.graph.json` (product id, brand, surface, gate)
- `ecosystem.json` (brands, 182 repos)
- `portfolio/core-surfaces.json` (owner/repo slug, brand_id, surface ids)
- `design_systems.yaml` (synthetic `brand_*` ids, pack ids, adoption status)
- `brand-packs/` (the directories that actually exist)

None of them share a key. The tool performs the three transformations by hand before this existed:
domain ↔ `surface`, bare repo name ↔ `repo` minus `repos/`, and brand label ↔ brand-pack directory
through a hyphen-insensitive key (`vibe-clubs` = `vibeclubs`).

It writes `factory/align/report/alignment.json` and `alignment.md`. Where a join fails it records
`unknown` and a finding. It never merges two brands on a guess; a plausible alias becomes a
`brand-alias-candidate` finding for a person to confirm.

Exit is 1 when any blocker exists, so it can run in CI. It is an index, not a new authority. Nothing
is edited here.

`factory/align/aliases.json` holds brand labels that name the same brand under different words
(`Starlight` and `Starlight Intelligence`). Each entry carries its evidence and a status. A
`proposed` alias is applied to the join and still reported as a finding, so nothing is claimed
silently.

## Live surface audit

`node factory/factory.mjs surface` runs the same check table against every property marked `live` in
`properties.graph.json` and writes `factory/surface/report/surface-audit.{json,md}`.

The checks travel: a surface that fails `viewport-cover` in a job fails it in production, because it
is the same code reading the same markup. What changes is the evidence base. Only the served HTML is
read, so checks that live in an external stylesheet are recorded as `unknown` rather than passed or
failed, and the report says so in its own limits block.

Where a `viewport-cover` failure is found, the audit reads the checkout and names the file that
would fix it, whether `viewportFit` is already declared, and whether the repo exports `viewport`,
`generateViewport` or metadata only. It does not edit anything.

Measured 2026-12-01: 24 live targets reachable, 17 failing, all 17 on `viewport-cover` alone, 13
with a located file in the checkout.

## What a job refuses to claim

A job at `stage: ship` is a candidate. It has passed static source checks and it has a preview
bundle with reproducible hashes. It has not been adopted by an owning repo, has not had a human
design review, and has no render evidence unless `captures/` has entries.

`ship` prints that last line out loud when there are no captures, so nobody has to discover it.

## Try it

```
node factory/factory.mjs init --id gate-demo --brief factory/fixtures/gate-demo/brief.md --generator fixture
copy factory\fixtures\gate-demo\variants\*.html factory\jobs\gate-demo\variants\
node factory/factory.mjs variants --id gate-demo
node factory/factory.mjs audit   --id gate-demo
node factory/factory.mjs promote --id gate-demo
node factory/factory.mjs ship    --id gate-demo
```

The fixtures are gate fixtures. They exist to show the audit passing and failing for the right
reasons, and they are not design proposals.

`node --test factory/test` covers the checks and the stage contract.
