# gencreator-hero — ui kit handoff

Candidate promoted from variant `a` of job `gencreator-hero`.

## What this is

- `index.html` — the reviewed source, byte-identical to the variant that passed the gate
- `tokens.css` — custom properties extracted from that source, not authored here
- `manifest.json` — hashes, audit result, brief, provenance

## What this is not

A candidate. It has passed static source checks. It has not been adopted by an owning repo,
has not been through a human design review, and any render claim requires captures.

## Handoff

1. Copy `tokens.css` into the owning repo as the brand layer, then map its names to that repo's convention.
2. Rebuild `index.html` as components in the repo's framework. Do not copy markup across frameworks.
3. Re-run `node factory/factory.mjs audit` in the owning repo after integration; the gate is about source, so it travels.
