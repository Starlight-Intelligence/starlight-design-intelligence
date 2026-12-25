---
name: design-factory
description: Run a design job end to end — brief, three directions, deterministic gate, rendered review, adversarial critique, handoff bundle, preview receipt. Use for any landing page, product UI, dashboard, deck or document that has to clear the estate's own bar before a person sees it. Pairs with emil-design-eng, refero-design, impeccable, web-design-guidelines and the owning brand pack.
---

# Design factory

One job, six stages, one owner each. The point is that a design cannot reach a
person on the strength of the agent's own opinion.

## Before anything: resolve the brand

```
node factory/factory.mjs resolve --brand "GenCreator"
```

That prints the brand pack on disk, the design system id and adoption state, every live
URL with its repo and stack, and the products. If it prints `no design system`, stop and
say so: a surface with no brand system produces slop by construction, and the fix is a
design-system row, not a page.

Read, in this order, and only what applies:

- `brand-packs/<pack>/` — the colour, type, motion and voice authority. It wins over taste.
- `skills/anti-slop-frontend/SKILL.md` — the refusal list.
- `skills/motion-and-interaction/SKILL.md` — when anything moves.
- `mobile-native` (Emil Kowalski's canon) — the 11 fixes and the never-ship table.
- `refero-design` — real screens, when a pattern needs grounding. Reference, never copy.
- `impeccable` / `web-design-guidelines` — the review pass, not the build pass.

External references are accelerators. They never replace the brand pack, the owning
repo's rules, or the release contract.

## The brief must answer five things

`factory init --id <slug> --brief <file>` refuses a brief without the first four.

1. `job:` the valuable job in one sentence, in the buyer's nouns.
2. `audience:` who, specifically.
3. `surface:` landing-page | product-ui | dashboard | deck | document | email.
4. `brand:` the brand key.
5. `referenceBar:` two or three named products and the one dimension each defeats.
   `Linear > restraint under density` is a bar. `modern and clean` is not.

Add `constraints:` and `acceptance:` with the `|` separator.

## Three directions, not five

Write `factory/jobs/<slug>/variants/a.html`, `b.html`, `c.html`. Each is one
self-contained HTML file: no remote script, no remote stylesheet, no build step. That
single constraint is what makes three directions comparable and what lets the gate read
all of them the same way.

Any generator may produce them: a designer agent, an Open CoDesign export, a v0 export
ported to self-contained HTML, Figma Make, or a person. Record which in
`--generator <kind>`. Do not mix generators inside one job.

Three directions must differ in composition, not in colour. If b is a with a new accent,
delete b and make a real second idea.

## The gate decides what moves

```
node factory/factory.mjs audit --id <slug>
```

Seventeen boolean checks, ten blocking. The score is `passed / total` and nothing else.
A blocking failure is not a style preference; each one names a measured defect.

Fix blocking checks by fixing the design. Never by editing `lib/checks.mjs`, and never by
dropping the failing variant if it is the better idea.

## Render, then look

```
node factory/factory.mjs render --id <slug>
```

Three widths: 390, 768, 1440. Captures go to `jobs/<slug>/captures/`. Look at them before
anyone else does. A page that passes the gate and looks wrong is a wrong page; the gate
reads source, it cannot see composition.

If `render` exits 3, Playwright is absent or the machine is held. Say that in the handoff
and give the command. Never describe a page as visually verified without captures.

## Critique by someone who did not make it

The maker is not the checker. Hand the winner to a different agent, at the exact
revision, prompted as a skeptical buyer who has already decided not to pay. Ask for the
three things they would fix and the one thing that would make them leave.

Findings go back to the maker or to `fixer`. Lowering a check is not a fix.

## Handoff, then a preview

```
node factory/factory.mjs promote --id <slug>
node factory/factory.mjs ship    --id <slug>
```

`promote` writes `ui_kit/<slug>/` with the source, extracted custom properties, a manifest
with hashes, and a README that says what is candidate and what is unknown. `ship` writes a
self-contained bundle plus a receipt.

Deployment is a separate act through the owning repo's pipeline. Never deploy from a job
folder, and never call a bundle a deployment.

## Done means

- `audit` passes with zero blocking checks, or the blockers are named and owned
- captures exist at 390 and 1440, and someone looked at both
- a second agent critiqued the exact revision and its findings are answered
- `promote` and `ship` produced manifests and a receipt
- the handoff states the platform it was checked on and the paths not exercised

## What this skill refuses

- A first draft handed over as finished
- A score invented to look finished
- A render claim with no capture
- A brand read from memory instead of `brand-packs/`
- A redesign of a surface whose design system does not exist
