# Publication spec v1

`publication.json` is the single source for a publication. The schema is `publication.v1.schema.json`
(`starlight.publication.v1`). Everything the reader sees is derived from it.

## Top level

| Field | Meaning |
| --- | --- |
| `id`, `system`, `kind` | Slug, one of the six system ids, and `brief`, `deck` or `report`. |
| `title`, `subtitle`, `date`, `version`, `status` | Shown in running heads and footers. The Research Institute accepts only its charter statuses. |
| `confidentiality`, `outcome`, `canon_refs` | Required by Private Office, Academy and Arcanea respectively. |
| `brief` | Audience, purpose, the decision, the decision owner and the one action. |
| `evidence` | `sources`, `claims`, `datasets`. See below. |
| `narrative` | `thesis` and an `arc` of beats, each naming its pages. |
| `assets`, `charts`, `diagrams` | Imagery with provenance, deterministic charts, deterministic diagrams. |
| `pages` | Ordered pages. Documents use blocks. Decks use one of ten layouts. |

## Evidence

- **Source.** Title, publisher, a URL or repository path, retrieved date, type. A repository source pins a revision.
  A private source is marked `private-owner` and carries no public URL.
- **Claim.** `id`, `source`, `text`, `quote` (verbatim, at most 400 characters), `locator`, `verification`, `verified_on`.
  `verified-quote` and `repo-fact` claims must contain every number of the claim text in the quote.
  A `derived` claim names a formula over other claims and is recomputed. `conflict_note` records disagreeing sources.
- **Dataset.** Rows of label and value, a unit, and a verbatim quote containing every value.

## Citing and numbers

Cite inline as `{C01,C02}`. Citations are numbered by first use and expanded into a references block.
A number written in prose must appear in a claim cited on the same page or in a chart dataset used on it.
Years are exempt. Hex colours are ignored.

## Blocks

`kicker`, `h1`, `h2`, `h3`, `lede`, `p`, `bullets`, `facts`, `metrics`, `callout`, `stamp`, `spacer`, `table`, `chart`,
`diagram`, `cols`, `references`, `ledger`. Charts and diagrams are referenced by id.

## Slide layouts

`cover`, `section`, `statement`, `two-col`, `chart`, `metrics`, `process`, `table`, `diagram`, `closing`.
A slide over 95 words is an error. Over 70 is a warning.

## Receipt

Each build writes `receipt.json` (`starlight.foundry_receipt.v1`): input hashes, output hashes, gate results, contrast
ratios, PDF font embedding, page counts, evidence counts by verification state, timings, tool versions, maker identity
(provider and harness) and `independent_review`.
