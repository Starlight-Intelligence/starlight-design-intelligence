#!/usr/bin/env bash
# Makes the ZIP a buyer would download, opens it in an empty folder, and runs the stranger's test from there.
set -euo pipefail
here="$(cd "$(dirname "$0")/.." && pwd)"
name="agent-ready-kit-$(node -p 'require(process.argv[1]).version' "$here/package.json")"
mkdir -p "$here/dist"
git -C "$(git -C "$here" rev-parse --show-toplevel)" archive --format=zip --prefix="$name/" -o "$here/dist/$name.zip" HEAD:packages/agent-ready
(cd "$here/dist" && sha256sum "$name.zip")

open="$(mktemp -d)"
unzip -q "$here/dist/$name.zip" -d "$open"
cd "$open/$name"
for private in listings release e2e/listing.spec.ts tests/package.sh; do test ! -e "$private" || { echo "$private must not ship"; exit 1; }; done
for needed in README.md package.json pnpm-lock.yaml registry.json skill/agent-ready/SKILL.md kit/index.ts app/api/complete/route.ts tests/clean-install.sh; do test -s "$needed" || { echo "$needed is missing"; exit 1; }; done
find . -type f | sort

pnpm install --frozen-lockfile
pnpm test
pnpm test:clean
