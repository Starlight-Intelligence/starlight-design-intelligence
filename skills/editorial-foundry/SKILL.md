---
name: editorial-foundry
description: "Use to produce a briefing, report, executive deck or handout as a finished, editable publication: PDF, PPTX, DOCX and responsive HTML from one source spec, with claim-level citations, deterministic charts and diagrams, brand tokens from one of six publication systems, and a build receipt. Use when the user asks for an executive brief, research report, board or investor deck, academy handout or editorial document and expects every page rendered and inspected."
---

# Editorial Foundry

One source spec in, finished documents out. The model writes the spec. The engine draws every page,
chart and diagram, so layout, numbers and brand tokens never depend on a model's rendering.

Engine: `engine/` (Python plus headless Chromium). Spec: `spec/publication.v1.schema.json`.
Systems: `systems/systems.json`. Examples: `examples/editorial-foundry/`. Gate: `evals/editorial-foundry-gate.md`.

## When to use it

- A document or deck that others will read, where claims need sources and pages need to render cleanly.
- A deliverable that must exist as PPTX or DOCX that a person can edit, beside a PDF.
- A repeat publication in one of the six systems.

Do not use it for a web page (use `world-class-web-release`), an infographic that is mainly illustration
(use `infogenius`), or a single image.

## The six systems

| System | Document | Slides | Required in every publication |
| --- | --- | --- | --- |
| `starlight-private-office` | light | dark | A confidentiality label. No pricing or capacity without an approval reference. |
| `starlight-research-institute` | light | light | A charter status, a Limitations heading, a references block. |
| `starlight-intelligence-systems` | light | dark | Claims about the substrate cite a repository file at a pinned revision. |
| `starlight-academy` | light | light | A learning outcome. |
| `frankx-editorial` | light | dark | FrankX voice rules. No Arcanea mythology. |
| `arcanea-publishing` | dark | dark | A canon file reference for lore. |

Tokens come from the pinned brand packs. A role marked derived in `systems.json` is computed by a stated
rule. Each system lists its open decisions. Identity decisions stay with Frank.

## Workflow

1. **Brief.** Write `brief`: audience, purpose, the decision the reader makes, the decision owner and the one next step.
2. **Evidence first.** Collect sources, then claims. Each claim has a source, a short verbatim quote, a locator and a
   verification state: `verified-quote`, `repo-fact`, `derived`, `owner-statement` or `judgment`. Put chart data in
   `datasets` with a quote that contains every value. Read a source before quoting it. If you cannot read it, do not cite it.
3. **Second reader.** A different agent checks every claim and dataset against its source. Apply its corrections before building.
4. **Narrative.** Write `narrative.thesis` and the arc. Each page belongs to one beat.
5. **Pages.** Compose with the block vocabulary (kicker, h1, h2, h3, lede, p, bullets, facts, metrics, callout, table, chart,
   diagram, cols, references) or, for decks, the ten slide layouts. Cite inline as `{C01,C02}`. Any number in prose must come
   from a claim cited on that page or from a chart dataset on it.
6. **Check.** `python3 -m foundry check <spec>`. Fix every error. Treat warnings as editing notes.
7. **Build.** `python3 -m foundry build <spec> --out <dir>`. Output: PDF, edition.html, DOCX (briefs and reports) or PPTX (decks),
   page PNGs, `receipt.json`.
8. **Look at every page.** Open each PNG. The engine checks fit, fonts and palette. It cannot judge hierarchy or taste.
9. **Independent review.** A reviewer on a different provider from the maker inspects typography, clipping, hierarchy, numbers,
   citations, originality and brand fidelity, and the verdict is recorded in the receipt's `independent_review`. When no such
   reviewer exists, record the gap. Do not count a second session of the maker's provider.

## Gates the engine enforces

- Schema, unique ids, narrative arc covers every page.
- Evidence: quote, locator and date for each verified claim; numbers in a claim appear in its quote; derived claims recompute;
  dataset values appear in the dataset quote; a private source never backs a public quote.
- Numbers on a page trace to a cited claim or a chart dataset.
- Editorial lint: contrast formulas, banned crutch words, all-caps prose. System rules: forbidden terms, required elements.
- Assets: file hash matches, and approved imagery exists in `brand-image-system/runtime/asset-registry.json`. A private-review
  asset stamps the output review-only.
- Layout: text fits its box using real glyph advances, no page overflow, nothing touches the page edge, PDF fonts embedded,
  HTML uses only palette colours, contrast ratios pass, DOCX and PPTX page counts match.

## Integrations

- **Atelier (approved imagery).** The foundry takes only registry-approved assets. See `references/atelier-intake.md`.
- **Command Center (execution tracking).** `receipt.json` is the record of a run. See `references/command-center-receipt.md`.
- **Drive.** A PPTX uploads to Google Drive with conversion to Google Slides. Text and slide count survive. Check the result.
- **Knowledge retrieval.** Evidence comes from Firecrawl, Drive, Notion and repositories. The engine never fetches.

## Limits

- Charts: bar, column, line. Diagrams: layers, flow, hub, at most eight nodes.
- Google Slides is a conversion of the PPTX, so its rendering is Google's. Inspect it in Slides.
- The engine does not generate imagery or approve identity. Fonts are OFL files fetched on first run.
- A passing build shows the document renders and cites. It does not show the claims are true. Step 3 does that.
