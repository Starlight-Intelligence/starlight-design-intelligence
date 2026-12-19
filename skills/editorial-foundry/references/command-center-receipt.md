# Command Center receipt mapping

Proposed mapping. It has not been accepted by the Command Center owner.

`receipt.json` is the machine record of one build. A tracker can ingest these fields without reading the documents.

| Receipt field | Tracker use |
| --- | --- |
| `publication.id`, `system`, `kind`, `version` | Work item identity. |
| `inputs.spec_sha256`, `inputs.systems_sha256` | Exact input revision. |
| `outputs[].path`, `bytes`, `sha256` | Artifacts and their hashes. |
| `gates.errors`, `gates.warnings` | Pass or blocked. |
| `post.pdf.pages`, `post.docx_render.pages` | Page counts verified in render. |
| `evidence.claims_used`, `evidence.verification` | Evidence coverage by state. |
| `timings_s.total` | Render time. |
| `maker.provider`, `maker.harness` | Who made it. |
| `independent_review` | Reviewer provider, verdict and head, or a stated gap. |

Execution tracking for this build is a session entry and ledger line in `agentic-ops-hub` under `ops/`, which links the
receipt hashes. Money, publishing and merge decisions stay with Frank.
