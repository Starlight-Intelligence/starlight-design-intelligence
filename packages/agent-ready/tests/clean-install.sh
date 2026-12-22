#!/usr/bin/env bash
# A stranger's first ten minutes: new app, install the kit, paste the README example, build, serve.
set -euo pipefail
here="$(cd "$(dirname "$0")/.." && pwd)"
work="$(mktemp -d)"
start=$SECONDS

(cd "$here" && pnpm registry:build)
cd "$work"
pnpm dlx shadcn@4.22.1 init --template next --base base --preset nova --name shop --no-monorepo --yes
cd shop
pnpm dlx shadcn@4.22.1 add "$here/public/r/agent-ready.json" --yes

# The example comes straight from the README, so the README cannot go stale.
node -e '
  const fs = require("fs")
  const blocks = [...fs.readFileSync(process.argv[1], "utf8").matchAll(/```tsx\n([\s\S]*?)```/g)].map((m) => m[1])
  const css = blocks.find((b) => b.includes("agent-ready.css")), lamp = blocks.find((b) => b.includes("export function Lamp"))
  if (!css || !lamp) throw new Error("README examples not found")
  fs.writeFileSync("app/lamp.tsx", lamp)
  fs.writeFileSync("app/page.tsx", "import { Lamp } from \"./lamp\"\n\nexport default function Page() {\n  return <Lamp />\n}\n")
  fs.writeFileSync("app/layout.tsx", css + fs.readFileSync("app/layout.tsx", "utf8"))
' "$here/README.md"

pnpm build
echo "Installed and built in $((SECONDS - start)) seconds"
pnpm start --port 3311 & server=$!
trap 'kill $server 2>/dev/null || true' EXIT
for _ in $(seq 30); do curl -sf localhost:3311 -o page.html && break; sleep 1; done
grep -q 'Place order' page.html && grep -q 'data-agent-confirm' page.html
echo "The page is served, with its agent marks"
test $((SECONDS - start)) -lt 600
