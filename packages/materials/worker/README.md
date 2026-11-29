# starlight-materials-reference (Cloudflare Worker)

A living reference for `@starlight/materials`: the zero-build glass-lab preview served
from the edge, so the shared materials can be inspected without a Next.js checkout or
a local dev server.

Serves:
- `/` — the glass-lab preview (self-contained HTML, no external requests)
- `/healthz` — build marker (added by the deploy command, not hand-edited)

## Build the reference

`ash
node worker/scripts/build-reference.mjs
`

Generates /tokens, /manifest.json and /components/<name> from the package source: change a component, rerun, redeploy. The component list lives in src/vendor/components.mjs, shared with the vendor CLI.

## Run locally

```bash
cd worker
npx wrangler dev
# http://localhost:8787
```

## Deploy (Frank's call — first-time publication)

First publication of a new site is a human-gated decision in this estate. When
approved:

```bash
npx wrangler deploy
```

The account is Frank.riemer97@gmail.com's (verified via `wrangler whoami`); the
OAuth token in `~/.wrangler` carries `workers:write` and `pages:write` scopes.

## Where the asset comes from

`public/index.html` is the glass-lab preview authored in
`frankx.ai-vercel-website` on branch `agent/opencode/glass-foundations`
(commits `9736e2046`..`a0ae191de`). It is copied, not regenerated; when the
preview changes upstream, refresh the copy here in the same commit that changes it.
