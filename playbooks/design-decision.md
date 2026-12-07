# Major experience design decision

A new primary journey or a change to how the user acts on their work requires a selection before implementation. The product owner keeps the decision in `docs/experience/<surface>/design-decision.json`. A correction to an existing journey starts from its accepted decision. Use Git history for supersession. Read the last rejected directions first and reopen one only when its recorded condition holds.

## Reference and select

Retrieve one task-relevant Refero item, a Figma node, an observed product screenshot, an actual interaction recording, and a scoped approved asset. Record the owner, locator, observation, permitted use and hash-bound evidence for each. Keep private sources in their approved store. An unavailable required source leaves the major decision open. Compare source and outcome across the recording, including the trigger, system response and recovery. A thumbnail cannot establish behavior.

Use the existing visual research workflow to render three directions using identical content and task. Vary composition and interaction. Fix criteria before scoring. Give the same scale to each board and record what a user can do, which evidence moves with their decision, how it behaves on mobile and the cost of the interaction. Choose the strongest supported direction. Give each rejected option a concrete reason and the condition that would justify revisiting it.

Run from the trusted design checkout, passing the product root explicitly.

```sh
node scripts/verify-design-decision.mjs "$PRODUCT/docs/experience/$SURFACE/design-decision.json" --root "$PRODUCT"
```

The record uses `schema_version: "starlight.design_decision.v1"`. Its top-level fields are `surface`, `job`, `owner`, `contract`, `references`, `criteria`, `directions` and `selection`.

| Field | Contents |
| --- | --- |
| contract | Hash-bound `brand` and `visual` objects, each with `path` and `sha256`. Root-relative file paths for `components` and `motion`. |
| references | Entries with `kind`, `source`, `owner`, `observed`, `use` and hash-bound `evidence`. Kinds are `refero`, `figma`, `screenshot`, `recording` and `approved-asset`. Use `analysis` for studies. An approved asset also supplies `approval.owner` and hash-bound `approval.record`. |
| private evidence | Set `private_witness: true` and bind the local JSON observation receipt. It records the matching `source` and `observation`, plus `observer`, `revision`, `mime` and `observed_sha256`. An authorized reviewer inspects the governed original. |
| directions | Three entries with unique `id`, `composition`, `interaction`, hash-bound `board`, and integer `scores` in criteria order. Score 1–5 per criterion. |
| selection | Highest-scoring `id`, `reason`, and two `rejections` with `id`, `reason` and `reopen_when`. Explain the tradeoff in a tie. |

Keep the visual contract in the owning product. Bind hierarchy, semantic tokens, real data and states, narrow-screen composition, reduced-motion equivalent and action latency budget. Point to the actual component registry and implemented motion source. The [Living Library contracts](https://github.com/Starlight-Intelligence/starlight-design-intelligence/blob/58dc76129d0261a749000eda96ddfcb2fcd1c881/examples/sis-living-library/contracts/components.json) and its [motion specimen](https://github.com/Starlight-Intelligence/starlight-design-intelligence/blob/58dc76129d0261a749000eda96ddfcb2fcd1c881/examples/sis-living-library/src/App.tsx) are reuse candidates. Check brand and runtime compatibility before reuse. Extend a registry only after an implementation has a named consumer and a demonstrated interaction.

## Implement and verify

The handoff names the first meaningful user action, expected persisted or exported result, an error or interruption, and recovery. An empty overview, illustration, static card or control with no observable effect fails when presented in place of that journey. Run Impeccable on the working surface. Use Living Design for identity and reusable component behavior, Media Excellence for export and playback, and Prompt Intelligence for the invariant brief and competing runs. Use Musashi to challenge every new dependency, skill, review step and artifact against the decision it changes.

Follow the [Frontier reviewer contract](https://github.com/Starlight-Intelligence/starlight-design-intelligence/blob/58dc76129d0261a749000eda96ddfcb2fcd1c881/evals/frontier-experience-review.md) for independent scoring, accessible interaction, measured performance and exact-revision browser evidence. Use a phone on the critical mobile path. Report emulation separately. Real-device evidence belongs in the product receipt. A passing decision validator establishes source integrity and selection structure. The reviewer still judges the work and verifies asset approval.

## Compare competing implementations

Freeze one brief, selected direction, data, available tools, time limit, model/billing cap and scoring rubric before either agent starts. Isolate workspaces and stop both at their limit. Use the same device, tasks, evaluator, warm-up and measurement method. Record per-run time, actual input/cached/output tokens and charges from the provider receipt, together with candidate content hashes. Preserve unknowns and exclude unmetered runs from cost-efficiency rankings. Artifact size measures deliverable size only.

Keep evidence for each dimension, failed tasks and accepted reusable work. Apply the product release gate separately. Re-run only after changing a named variable. Keep the winning implementation or its accepted mechanism only when another product task will use it.

## Host discovery

ChatGPT uses the installed design orchestrator. Codex and cloud workers read the owning repository's AGENTS.md and pinned authority. Claude and Gemini use their existing AGENTS.md imports. Record host, resolved revision and command result on each actual run. For CI enforcement protect the owning caller, nominate the major surface paths and its decision, and require its existing Frontier verdict. The reference-first preflight and the independent review use that same workflow.
