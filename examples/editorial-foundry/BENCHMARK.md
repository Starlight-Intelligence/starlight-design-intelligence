# Editorial Foundry benchmark, 2026-12-09

Three reference deliverables, built and checked on 2026-12-09. Measured values come from the build receipts and the files.
Anything not measured is marked. Nothing here compares against another tool.

## Measured

| Deliverable | Pages | Claims, sources | Gate errors, warnings | Build time | Files |
| --- | --- | --- | --- | --- | --- |
| Private Office executive brief | 2 | 10, 1 | 0, 0 | 1.7 s | PDF 43 KB, DOCX 101 KB, HTML 14 KB |
| Starlight Intelligence executive deck | 12 | 26, 6 | 0, 2 density | 5.8 s | PDF 68 KB, PPTX 69 KB, HTML 82 KB |
| Agent reliability report | 8 | 23, 18 | 0, 0 | 3.6 s | PDF 111 KB, DOCX 516 KB, HTML 67 KB |

Build time covers gates, HTML, Chromium, PDF checks, DOCX and a LibreOffice render check, on one machine.

**Rendering cost.** No model or paid service runs during a build. The cost is CPU time on the machine, about 11 seconds for all three.
Fonts are OFL files fetched once and cached.

**Editability.**
- PPTX deck: 220 shapes, 158 of them native text boxes, no pictures. Slide tables and charts are drawn as shapes and text boxes, so
  a person edits text freely and edits chart values by hand. There are no native PowerPoint tables or charts.
- DOCX brief and report: native paragraphs and tables (4 and 11 tables). The five report charts and the brief diagram are pictures.
  Text and tables edit in Word. Charts need the spec and a rebuild.
- Google Slides: the deck PPTX converts through the Drive connector to a native Slides file with 12 slides and all text.
  Google's own rendering was not inspected, because the thumbnail host is blocked from this environment.

**Human correction effort, as findings.**
- Evidence: a second reader checked 21 claims against their sources before the build. Four needed a correction, all wording that
  overstated the source (19%).
- Round one review, every page: 41 findings (brief 10, deck 15, report 16), 7 of them blockers. All blockers were fixed.
- Round two re-checked 24 earlier findings: 18 fixed, 6 partly, none open. It raised 1 new blocker, 9 should-fix and 7 nits.
  The blocker and most should-fix items were fixed. The rest are listed below.
- Several findings were engine defects, found once and fixed for every publication: a bar chart that scaled each chart to its own
  maximum, labels that wrapped, URLs that broke mid-token, DOCX tables that lost their widths, header and footer tabs, and a check
  that missed numbers in repo-fact claims.

**Model consumption.** Not measured end to end. The authoring session was compacted mid-run and the lead agent's token use is not
visible from inside it. Reported use of the four review calls: about 1.3 million tokens across two rounds. Claim gathering and
the claim check used further agents whose use was not recorded. Treat any cost figure for the whole run as unverified.

**Production time.** Not measured end to end, for the same reason. Build time is the only wall-clock figure above.

## Review independence

Every reviewer was on the maker's provider. The receipts record this as a gap. A reviewer on a different provider has not
looked at these pages. That review is the first thing to run before any of the three is used outside this repository.

## Findings still open after round two

- Report: the bootstrap-interval statement on the tau-Rec page rests on the paper's table caption and has no ledger claim.
  The report's own reading, "mostly within noise", is labelled as such. The proposed order of the release-gate steps is labelled as the authors' proposal.
- Deck: the quote for the premium-label claim shows two table rows, and rows two to nine match the source but are not quoted.
  Four older quotes strip markdown emphasis from the source line. Slide 4 cards and the slide 10 flow still use little of their area.
  The step order on slide 10 is the deck's own reading of the route.
- Brief: DOCX bullet and source hanging indents differ slightly from the PDF.
  Timing statements are prefixed "The offer notes specify". They remain owner statements that nobody has verified.
- Charts: gridlines pass behind value labels on one chart, and the horizon chart has no 16-hour line.
- Google Slides rendering is not inspected.

## What the pass does not show

That the claims are true beyond their quotes, that Private Office statements are accurate (they are owner statements and
the source is private), that any layout is the best layout, or that a different-provider reviewer would agree.
