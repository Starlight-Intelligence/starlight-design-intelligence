# Arcanea interface briefs, 8 December 2026

72 interface-screen briefs in 18 batches of four, for the Arcanea product and brand architecture review in `brand-packs/arcanea/explorations/2026-12-08-product-architecture/`. They follow the shape of `briefs/2026-11-27/README.md`. Every brief is `tier: "explore"` and `candidates: 1`; none approves an asset or a design.

These briefs describe product interfaces rather than artwork. Existing Arcanea art is referenced as labelled slots and composited from the original files in Figma, because no approved canon master set exists (see `SOURCE_AUTHORITY.md` and the Guardian visual audit). Higgsfield is not used (`DESIGN.md` section 6). Generation runs through Vercel AI Gateway.

Each `destination.placement` carries the screen ID, batch, implementation status and owning issue. Screen IDs (`ARC-NN-X`) are the stable keys for Figma frames, implementation PRs and the Interface Atlas.

To validate:

```
node scripts/validate-creative-briefs.mjs briefs/2026-12-08 --expect-total 72 --checkouts <dir with sibling checkouts>
```

Source revision: `Arcanea-Labs/arcanea-ai-app` at `9cb32729d88378e2c2840f83e1bbbebd7a1e3f68`.
