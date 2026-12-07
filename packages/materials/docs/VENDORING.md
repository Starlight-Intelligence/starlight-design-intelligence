# Vendoring @starlight/materials

The package is not on npm (publication is Frank's), so consumers vendor it. Until
now that meant hand-copying files and hand-typing a commit hash into a header —
six repos did it, every hash was typed by an agent, and nothing checked drift.

`bin/vendor.mjs` makes it mechanical, with one source of truth and a check a
consumer's CI can run without this package present.

## Commands

Run from `packages/materials`:

```bash
node bin/vendor.mjs components                       # what can be vendored, and its files
node bin/vendor.mjs add <component> --at <consumer>  # copy, stamp, manifest
node bin/vendor.mjs emit-check --at <consumer>       # write the consumer's own check script
node bin/vendor.mjs check --at <consumer>           # verify from here (same rules)
```

The commit defaults to this checkout's `HEAD`, so no hash is ever typed by hand.

## In the consumer

```bash
node <package>/bin/vendor.mjs add evidence-ladder --at .
node <package>/bin/vendor.mjs emit-check --at .
node scripts/vendor-check.mjs     # exit 1 on any error; this is the CI step
git add .materials-vendor.json scripts/vendor-check.mjs components/starlight-materials/
```

Files land under `components/starlight-materials/<component>/…`, imports are
rewritten to extensionless (most consumer tsconfigs do not allow `.ts` in import
paths), and `.materials-vendor.json` records the commit and a body checksum per
file.

## What the check enforces

1. **Body checksum** — sha256 of the file with the vendor header stripped, so
   re-vendoring at a newer commit only changes it when the code changed. A
   mismatch means someone edited a vendored file, which this layer forbids:
   fix the package, then re-vendor.
2. **Header commit equals manifest commit** — provenance drift fails loudly
   instead of claiming a version the manifest does not know.
3. **No unmanifested copies** — a stray file under the vendor directory carrying
   the vendor marker is the same bug with no record at all.

## Adding a component to the vendorable set

Add it to `COMPONENTS` in `bin/vendor.mjs` (name and the files that make it work
alone: leaf modules plus the React wrapper, never another directory's code).
The emitted `scripts/vendor-check.mjs` is generated from the same rules; if the
rules change, regenerate it in every consumer.

## When npm publication happens

Delete this document, the vendor directory and the manifest in each consumer,
`pnpm add @starlight/materials`, and import normally. The check script goes too.
