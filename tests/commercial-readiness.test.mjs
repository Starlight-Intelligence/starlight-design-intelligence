import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import {
  evaluateCommercialReadiness,
  formatMarkdownScorecard,
} from "../scripts/validate-commercial-readiness.mjs";

function makeTempRepo(files) {
  const dir = mkdtempSync(join(tmpdir(), "sdi-commercial-gate-"));
  for (const [rel, content] of Object.entries(files)) {
    const abs = join(dir, rel);
    mkdirSync(join(abs, ".."), { recursive: true });
    writeFileSync(abs, content, "utf8");
  }
  return dir;
}

test("passing product repo clears all six commercial readiness checks", () => {
  const dir = makeTempRepo({
    "package.json": JSON.stringify({
      name: "clean-product",
      scripts: { test: "node --test", "type-check": "tsc --noEmit" },
    }),
    "app/page.tsx": "export default async function Page() { return <main className='motion-reduce:transition-none'>Ready</main>; }",
    "app/llms.txt/route.ts": "export async function GET() { return new Response('# Clean'); }",
  });

  try {
    const report = evaluateCommercialReadiness({ repoPath: dir });
    assert.equal(report.verdict, "PASS");
    assert.equal(report.counts.fail, 0);
    assert.equal(report.counts.warn, 0);
    assert.match(formatMarkdownScorecard(report), /Verdict: \*\*PASS\*\*/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("negative cases fail closed on dead checkout links, ssr:false homepage, hype tells, and missing test script", () => {
  const dir = makeTempRepo({
    "package.json": JSON.stringify({ name: "broken-product", scripts: { dev: "next dev" } }),
    "app/page.tsx": "export default function Page() { return <a href='https://gumroad.com/l/legacy'>Buy for 10x overnight</a>; }",
    "app/v3/v3-content.tsx": "const Below = dynamic(() => import('./b'), { ssr: false });",
  });

  try {
    const report = evaluateCommercialReadiness({ repoPath: dir });
    assert.equal(report.verdict, "FAIL");
    const byId = Object.fromEntries(report.checks.map((c) => [c.id, c]));
    assert.equal(byId["no-dead-legacy-checkout"].status, "FAIL");
    assert.equal(byId["ssr-homepage-integrity"].status, "FAIL");
    assert.equal(byId["honest-offer-and-voice"].status, "FAIL");
    assert.equal(byId["verification-harness"].status, "FAIL");
    assert.equal(byId["machine-readable-discovery"].status, "WARN");
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
