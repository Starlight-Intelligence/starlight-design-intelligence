# Editorial Foundry release gate

A publication is accepted when every item below has evidence. Scores do not offset a failed item.

## Mechanical (the engine)

| Check | Evidence |
| --- | --- |
| Spec gates | `python3 -m foundry check` reports 0 errors. |
| Build | `receipt.json` has `gates.errors` of 0 and every output hash recorded. |
| Fonts | PDF fonts are embedded. |
| Palette | HTML uses only the system palette. Contrast ratios pass. |
| Page count | PDF and DOCX page counts match the spec. |
| Tests | `python3 -m unittest discover -s tests` passes. Every gate has a failing case. |

## Judged (a reviewer, recorded in the receipt)

The reviewer opens every page PNG and answers yes or no with the page number:

1. Typography: sizes, line lengths and weights follow a clear hierarchy. Nothing is clipped or crowded.
2. Hierarchy: the first thing on each page is the thing that page is for.
3. Numbers: each figure matches its cited claim and source.
4. Citations: each citation resolves to a claim that supports the sentence.
5. Originality: the pages read as authored. No stock phrases, no filler.
6. Brand fidelity: palette, type and required elements match the system.

## Independence

The maker does not sign off. For consequential work the reviewer is on a different provider from the maker.
A same-provider review is recorded as a gap, and the receipt's `independent_review` says so.

## Claims check

A second reader verifies each claim and dataset against its source before the build. Wording that overstates a
source is corrected in the ledger. The corrections are kept with the evidence.

## Not established by a pass

That a claim is true beyond its source, that imagery rights are cleared, that a surface is approved for release,
or that a customer outcome follows. Those stay with their owners.
