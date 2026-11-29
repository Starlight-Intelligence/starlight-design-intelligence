# starlight-materials-reference (Cloudflare Worker)

The living reference for `@starlight/materials`, served from the edge so the
shared materials can be inspected without a Next.js checkout or a local dev
server. Live at `starlight-materials-reference.frankxai.workers.dev`.

Serves:
- `/` — the glass-lab preview (self-contained HTML, no external requests), with the reference nav injected
- `/tokens/` — every `--sl-*` token rendered as a swatch, generated from `tokens.css`
- `/tokens.css` — the raw token file, as shipped
- `/components/` — the vendorable index
- `/components/<name>/` — per component: contract, **rendered demo states**, and full source
- `/manifest.json` — the vendorable set, machine-readable

## Build the reference

```bash
cd worker
npm install            # react, react-dom, typescript 5.x — demo-rendering tooling only
node scripts/render-demos.mjs     # server-renders each demo from the package source
node scripts/build-reference.mjs  # generates tokens, manifest, component pages, lab nav
```

Everything is generated from the package source: change a component or a demo
spec, rerun both, redeploy. `build-reference.mjs` refuses to run without
`render-demos.mjs`'s output, so the committed pages can never silently lose
their rendered sections. The component list and demo specs live in
`src/vendor/components.mjs`, shared with the vendor CLI and the tests — the
site, the tool and the suite cannot disagree about what is vendorable.

## Run locally

```bash
cd worker
npx wrangler dev
# http://localhost:8787
```

## Deploy

The Worker is already published (first publication approved by Frank,
2026-11-29). Redeploying after a merge follows the same command:

```bash
cd worker
npx wrangler deploy
```

## Where the asset comes from

`lab.html` is the glass-lab preview authored in `frankx.ai-vercel-website` on
branch `agent/opencode/glass-foundations` (commits `9736e2046`..`a0ae191de`).
It is copied, not regenerated; `public/index.html` is always generated from it
(the pristine copy keeps exactly one header), so never edit `public/` by hand.
