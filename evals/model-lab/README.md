# Model lab: how we test which model and pipeline to use for which task

Author: Claude (Sonnet 5.5), 2026-12-08, revision 1. Review state: unreviewed draft.

Question this answers: for each kind of design and web task, what is the cheapest model and pipeline whose output a buyer would not decline? The answer is a routing table backed by recorded runs, not a leaderboard.

## Principles

1. **Compare pipelines, not only models.** A cheap model inside plan, build, critique and fix often beats a one-shot from a dearer model. The matrix is pipeline x model tier x task, with 3 pipelines and 3 tiers, so every cell is affordable.
2. **Maker is not checker.** The judge is a different model family from the maker. A cell's critic is also a different family from its builder.
3. **Deterministic checks first, taste second.** Anything a script can verify (landmarks, alt text, contrast, mobile viewport, reduced motion, invented numbers) is scored by script. The model judge and Frank only see what scripts cannot decide.
4. **Pairwise, blind, position-swapped.** Absolute 0 to 5 scores from a model drift. The judge sees two outputs with labels shuffled, answers which is better and why, then sees them again swapped. A disagreement between the two passes counts as a tie.
5. **Calibrate the judge against Frank.** Frank picks a winner on about 10 pairs. If the judge agrees on fewer than 7, its verdicts are advisory only. Picks go to `starlight/ops/TASTE_FEEDBACK_LEDGER.jsonl`.
6. **Report wins, ties and losses, not averages.** With 3 runs per cell the sample is small. A table says "A beat B in 5 of 7 pairs", never "A is 12% better".
7. **Every claim carries its evidence.** A run is a record: prompt, pipeline, model, output, check results, tokens, cost, seconds. Nothing is summarised without the record behind it.
8. **No publishing.** Outputs are static files in `runs/`. Nothing here is deployed or sent. A write-up goes on a Starlight site only after Frank approves it and a claims audit passes.

## Pipelines

| Id | Shape | Calls |
| --- | --- | --- |
| `oneshot` | One sophisticated prompt with the brief, constraints, input and output contract | 1 |
| `orchestrated` | Orchestrator writes a plan as JSON, builder executes it, critic (other family) lists defects against the rubric, builder fixes | 4 |
| `fanout` | Orchestrator splits into independent parts (hero, proof, form, footer), subagents build each from the shared plan, orchestrator integrates | 1 + N + 1 |

Subagents are separate headless `opencode run` calls. They share nothing except files on disk: the plan, the brief and prior outputs. This keeps each context small, which is what makes cheap models viable.

## Tasks

`tasks.json` holds 10 tasks across topics `webdesign/*`, `code/*` and `text/*`. Design tasks use real Starlight pages as input (the two duplicated lab pages on frankx.ai) so improvements are applied, not synthetic. Two tasks (W5, W6) use seeded defects, which makes them objectively scorable.

## Scoring

1. **Checks** (`checks.mjs`): self-contained HTML, one h1, heading order, alt text, labelled controls, viewport meta, `lang`, media queries, `prefers-reduced-motion`, minimum font size, declared colour contrast, anti-slop patterns, and invented-claim patterns (percentages, "10x", customer counts with no source).
2. **Rubric**: the existing `web-visual-quality-rubric.md` (30 points) and `ui-quality-scorecard.md` for design tasks, read by the judge from the HTML and the check report. Visual inspection of rendered screenshots is phase 2, because the machine is too short on RAM to run a browser; a cloud render step will add mobile and desktop captures.
3. **Pairwise judge** over the two best cells per task, then Frank on the finalists.

## Running

```
node evals/model-lab/lab.mjs --tasks W5,W6 --pipelines oneshot,orchestrated --models vercel/deepseek/deepseek-v4.1-flash
node evals/model-lab/report.mjs runs/<runId>
```

Cheap models only until Frank approves spend on mid and top tiers. Free and Token Pass routes first, opencode Go second.

## Known limits

- The first review eval (6 planted bugs, 5 old diffs) did not separate models: all five caught every planted bug. This suite is harder on purpose.
- Judges are models. Calibration against Frank is the only protection from a shared blind spot.
- Screenshots are absent in phase 1, so visual claims are provisional.
- Lab records can be pushed to Langfuse as traces and datasets; `runs/*/records.jsonl` is already shaped for that.
