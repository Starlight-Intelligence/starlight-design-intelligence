---
name: atelier-editorial-composition
description: Compose private editorial cover studies with verified local references in the existing Brand Image Runtime.
---

# Prepare an edition

Codex · 14 December 2026 · revision 1 · candidate procedure

1. Read the owner pack and [playbook](README.md). Resolve the actual article, reader task, evidence and cast. Use a photo for a documentary brief. Resolve every source in VIS. Never copy approval from a related edition.
2. Select a row in [collection.json](collection.json) or supply a private collection with the same keys. Set an action that can be seen. Use the family prompt as art direction only. No provider is called.
3. Build a private job JSON. Supply date, version, uiFont, fonts, bindings and optionally collection (absolute JSON path) and channels. Each named font has an absolute path and sha256. Each binding key matches a plate ID. Its art has path, sha256, version and optional VIS record. Include rights, version and original settings. Supply the same path and hash pair for identity when casting. An optional logo also needs an ownerReceipt. Never pass a vendor mark to an image model.
4. Set direction.audience, action, tokens.display and tokens.mono using the job font names. Optional fields include family, template, subtitle, prompt, aspect, character, medium, portrait, contain, paid, sponsor and evidenceRequirements. Use medium photograph for a founder story. Use contain for a face, gesture, technical capture or chart that cropping could harm. Review the photo's permission boundary separately. Keep all private source paths outside Git.
5. On an admitted host with Node 24, Python, FontTools and WOFF2 support run the tests and compose into a new absolute output directory. Only use trusted local configuration and owner-reviewed font files. Keep the existing private ledger in place.

```sh
node --test atelier.test.mjs
node atelier.mjs /private/job.json /private/new-edition /private/existing-generation-ledger.jsonl
```

6. Open index.html locally. Switch between hero, YouTube and social. Inspect the SVG at full resolution and thumbnail scale. Compare the physical reference and all three titles. Verify the plan’s evidence and retain the original record. Check the asset sidecar and both ledger entries before handing off to VIS. If interrupted, preserve the partial folder, reconcile its records and start a fresh version.
7. Record independent scores against final hashes. Run the existing media-job validator and rights checks before any promotion. Review holds are explicit. Gallery filters, local score calculations and successful tests confer no authority.

## FrankX campaign production

Codex · 14 December 2026 · revision 2 · internal review

Use [the retrieval protocol](../../../../../playbooks/character-canon-retrieval.md) and its private atlas. Resolve the host and companions with resolveCast against the exported inventory. Architect checks a join, Creator folds a scene, Composer auditions a change, Founder weighs a choice. They share host.frank. A founder documentary requires a verified photograph. Keep Nilo's ivory camera eyes, Brio's copper antenna and Riff's claws visible when their actions carry the explanation. The shared cast sheet proves the reference only. Confirm the selected row against the frame.

- **Direction.** Match a question in [the article set](frankx.json) to a pinned source. Recheck processing options and plan terms before rendering a new edition. A changed fact requires a new assignment.
- **Explanation.** Use a decision table for alternatives and numbered steps for dependencies. Retain dates and optional paths. Use a character when a gesture explains more than a table.
- **Thumbnail.** Use the shortest question that preserves the decision. Check it at 180 px with the metadata covered. Reject an unreadable answer or a clipped hand.
- **Social.** Lead with the evidence in the top crop. Repeat the test at phone width. Read the social title aloud without the article.
- **Independent review.** Give the reviewer the exported bytes, article and source sheets without the maker's scores. Require ten marks, the independent craft score, specific defects and receipts tied to the exact export. Pass the reviewer identity from the trusted review workflow to assess. Its structural checks cannot authenticate a person. Keep the approved list empty until VIS and the owner clear the exact placement.

Set sessionRef in the private config to the actual composition run reference. Pass the raster run reference separately. Use non-secret run IDs only. Omitted values leave the edition on hold. The private config names repo (FrankX checkout), revision (full commit), inventory and bindings (absolute JSON paths from the existing job), date and version. Keep references local. Use a new directory for each run. The optional encoder requires an existing Sharp installation available to Node. A caller may also supply its approved Sharp instance to exportRasters.

```sh
node --test atelier.test.mjs campaign.test.mjs
node campaign.mjs /private/config.json /private/edition /private/existing-generation-ledger.jsonl
node campaign.mjs --raster /private/edition /private/existing-generation-ledger.jsonl "$ATELIER_SESSION_REF"
```

## Flagship composition check

Revision 3 · Codex · 14 December 2026 · candidate

Before rendering, confirm the job's pinned article bytes, section heading and current brand assets. Choose one editorial object or worked example. Write four separate briefs. A new channel size alone never creates a fourth composition.

| Role | Test | Example from the dictation article |
| --- | --- | --- |
| Hero | Does the opening scene make the question concrete? | Show a sentence before and after removing a filler word. |
| Discovery thumbnail | Can a reader see the single change at 180 pixels? | Strike only the word being questioned. Keep the player badge area clear. |
| Intelligence plate | Can someone check the explanation against a named section? | Compare where four tools process audio, with the original date and optional paths. |
| Social magazine cover | Does it offer a useful exercise on its own? | Dictate the same message twice and count manual corrections. |

Open Graph adapts the hero. Use placements.json to locate the original image, route, canonical field, source revision, target heading and proposed alt text. A null canonical field means the MDX omitted it. Verify the rendered canonical before integration. Keep established URLs and titles, redirects, links and indexability intact. If the article changes, read the diff and reconcile all claims before updating its digest. Preserve earlier exports.

Set ATELIER_EVIDENCE to the private edition folder for the full campaign test with Python jsonschema. Check the five placements, their role and channel mappings, article digests, exact SVG sources, output sizes and review state. Review the actual pixels independently before releasing. The private gallery switches both visible titles and alt text.

Hero WebPs are 640, 1280 and 1920 pixels wide. Use the PNG exports for Open Graph, YouTube and portrait social. Preserve the SVG and its evidence alongside the derivatives. Never substitute a YouTube crop for the OG card.

## Independent review of a frozen edition

Codex · 14 December 2026 · revision 4 · internal review

Assign a different reviewer in the admitted review channel. Give them the original article and reference sheets, the exact raster files and a blank worksheet. Withhold the maker's assessment. Do not upload private materials to a new service. Supply the actual reviewer's name from that channel when checking the completed copy.

```sh
node review.mjs prepare /private/edition /private/blank.json
node review.mjs page /private/edition /private/Review-Codex-YYYY-MM-DD-v1.html
node review.mjs check /private/edition /private/completed.json "Independent reviewer"
```

The optional HTML worksheet contains the exact raster bytes and blank questions for offline inspection. Keep it private. Give the reviewer the verified reference sheets separately. Use the actual size and 180 px controls before confirming the two inspections. Save a draft to disk before closing. Resume it only in the same edition. Download the completed worksheet and run check on the unchanged edition. The page displays score feedback and cannot authenticate the reviewer. Never use a maker-filled worksheet as independent evidence.

When testing this view set ATELIER_EVIDENCE to a private edition and ATELIER_JSDOM to an existing jsdom package directory. The simulated review exercises save, recovery and grading on synthetic images. Browser and physical-device inspection remain separate.

Open every file at native resolution and again at 180 pixels wide. Check the figure against the source section, face and hands against the master, logo proportions against the approved file and type against the pinned font. Check the small image without the surrounding article. Record one concrete finding per output. Set reviewer once, then fill scores in the listed order, craft30, fullSize, thumbnail, decision (accept, revise or reject) and notes. Preserve every other field. A changed file, sidecar, source composition, job or placement invalidates the packet. Issue a new worksheet after a correction.

A passing visual score cannot grant rights. The check recomputes local evidence, relies on a separately authenticated reviewer and never publishes or updates approved.json. Keep VIS registration separate. Follow scripts/register-media-asset.mjs in preview mode only after the approved job, rights, review, session and VIS lineage evidence exist. Keep model and seed null for deterministic Atelier exports. The registrar checks the source SVG and its sidecar, the two font digests, renderer and compositor, the encoder, session references and VIS derivative lineage. Generated source artwork retains its own original provenance. Register the source version before freezing a release candidate. Any later metadata correction requires a new review packet. Preserve previous editions. The standard provider path continues to require a named model. Never fabricate a generation model, session reference, output ID or approval to satisfy it.

### Vendor guest references

- [OpenAI's Codex catalog](https://github.com/openai/codex/blob/main/codex-rs/tui/src/pets/catalog.rs) identifies the built-in companion. A paper stoat bringing a test receipt is an original storyboard proposal. Do not label it an official sprite.
- [Anthropic's Claude Code changelog](https://github.com/anthropics/claude-code/blob/be16a12e08db4bac78a9c5674a142dcdc5fc652c/CHANGELOG.md#L5963) confirms Clawd and describes foot placement. The [earlier rendering note](https://github.com/anthropics/claude-code/blob/be16a12e08db4bac78a9c5674a142dcdc5fc652c/CHANGELOG.md#L7812) also identifies the eyes. Neither grants rights or supplies a turnaround. Hold the terracotta proofreader proposal separately from Riff.
- [GitHub's Copilot guide](https://brand.github.com/brand-identity/copilot) retires the mascot head. Use a human navigator checking two proofs for the editorial concept and keep any approved vendor lockup separate.

### Checking a plate against the article

Pin the article revision and section. Give each row a short, unique source excerpt in rowSources. For a comparison matrix use the exact column, field and value. Keep the table and alt text in the same order. Check the line numbers in placements.json against that article revision. The check locates evidence. The reviewer must still establish that the caption follows from it and that commercial terms are current. If a thumbnail needs a taller subject, use feature.discovery with three lines that read back as the exact YouTube headline. Inspect at 180 pixels with the duration badge area covered.

### Evidence in the illustration

Use monthly-gap for an individual US monthly list-price comparison. Reopen the publisher's article and the vendor's pricing page before a fresh edition. Record the date, currency, billing interval and exact URL in feature.pricing. Keep the date fixed for a replay. Use the same basis for both bars. Check the headline and caption against the calculated difference. A price gap alone cannot establish value. Hold conflicting plan names for editorial review.

Use label-proof for a typesetting exercise. Show the clipped example in discovery and give the full answer in the article. Set feature.sample to the label and quote it in the description. Keep the crop boundary visible. Never attribute a constructed example to a real application or call it a test result. Both treatments use outlined brand fonts and require the usual source and rights review.
