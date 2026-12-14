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
