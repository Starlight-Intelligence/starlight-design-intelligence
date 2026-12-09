# Atelier intake

Operation Atelier owns approved imagery. The foundry consumes it and never generates or approves it.

## Contract

- The foundry reads `brand-image-system/runtime/asset-registry.json` in this repository.
- An asset in a spec has `id`, `path`, `sha256`, `rights`, `alt`.
- `rights: registry-approved` requires an entry with the asset's `registry_id` in that registry. Without one the build stops.
- `rights: private-review` builds, warns, and stamps the output review-only. Use it for drafts only.
- The file hash in the spec must match the file. A changed image fails the build.

## State on 2026-12-09

The registry holds no approved assets. The three reference publications use no imagery. They rely on type, rules,
charts and diagrams drawn by the engine. The first approved asset unlocks imagery with no engine change.

## Handoff

Atelier supplies the registry entry and the file. The editor adds the asset to the spec with its hash and alt text,
places it in a block, and rebuilds. Rights and identity approval remain Atelier's and Frank's.
