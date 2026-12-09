# Editorial Foundry examples

Reference publications built with `skills/editorial-foundry`.

| Folder | System | Format | Pages |
| --- | --- | --- | --- |
| `private-office-executive-brief/` | Starlight Private Office | brief | 2 |
| `starlight-intelligence-executive-deck/` | Starlight Intelligence Systems | deck | 12 |
| `agent-reliability-intelligence-report/` | Starlight Research Institute | report | 8 |
| `system-specimens/` | all six systems | one-page specimens | 1 each |

Each deliverable folder holds `publication.json` (the source) and `out/` (PDF, PPTX or DOCX, responsive HTML with fonts, and
`receipt.json`). Rebuild with `python3 -m foundry build <publication.json> --out <dir>` from `skills/editorial-foundry/engine`.
Specimens are generated with `tools/make_specimens.py`.

The Private Office brief is a reference sample. Its claims are owner statements from private notes, and commercial terms are removed.
[BENCHMARK.md](BENCHMARK.md) lists what was measured and what is still open.
