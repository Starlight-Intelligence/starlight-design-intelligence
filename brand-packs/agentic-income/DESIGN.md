# Agentic Income Design

- Machinery-first composition: one operating contract, one outcome pack, one review path.
- Use restrained financial signals, legible economics, and dated evidence.
- Conversion must distinguish available open-core actions from unavailable paid offers.
- Missing: claim-status tokens, disclosure patterns, economics tables, checkout states, and proof attestation UI.

## Economics tables carry their own reading rule

A rate printed as prose is not a bar. This pack's tables use `TermBar` and its `parseRate()` from
`@starlight/materials` (merged at `packages/materials/src/metrics`, PR #141):

- a **single plain percentage** draws a filled track;
- a **flat fee** draws a short stub, because a flat fee has no percentage to scale;
- a **range** ("20 to 30%"), a **rate cap** ("up to 25%"), **tiers** (two percentages in one string),
  a **seller-set** or **platform-default** rate, and an unpublished rate all draw the same hollow dashed
  rule. That is the honest state, not a missing one: a bar makes a number look more settled than it is.

The figure itself is printed beside the track, and the track is `aria-hidden`; the label (`sale %`,
`days`) is visible so a reader never has to guess which number a track belongs to.

This is provenance, not decoration: if the rule changes, it changes in the package and in this note
together.
