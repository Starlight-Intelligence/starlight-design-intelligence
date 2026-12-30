import test from "node:test";
import assert from "node:assert/strict";
import { reportReleaseRisk, inspectGit } from "../scripts/report-release-risk.mjs";
const base = "a".repeat(40), head = "b".repeat(40);
const f = (path, status = "M") => ({ path, status });
const check = (files, lane) => {
  const r = reportReleaseRisk(base, head, files);
  assert.equal(r.suggestedReview, lane);
  assert.equal(r.releaseAuthorized, false);
  assert.equal(r.existingGatesRequired, true);
};
test("homepage-only path is an inspection candidate, never approval", () => { check([f("app/page.tsx")], "inspect-for-metadata-only"); check([f("apps/web/app/layout.tsx")], "inspect-for-metadata-only"); });
test("unknown and mixed changes retain review", () => { check([f("app/page.tsx"),f("components/Card.tsx")],"standard-review"); check([f("README.md")],"standard-review"); });
test("governance and sensitive paths escalate", () => { for(const p of [".github/workflows/release.yml","scripts/governance/check.mjs","app/api/route.ts","apps/web/app/auth/page.tsx","pnpm-lock.yaml","vercel.json","AGENTS.md","app/checkout/page.tsx"]) check([f("app/page.tsx"),f(p)],"full-review"); });
test("file lifecycle and malformed inventories escalate", ()=> { check([f("app/page.tsx","D")],"full-review");check([f("app/page.tsx","R")],"full-review");check([f("../page.tsx")],"full-review");check([f("app/page.tsx"),f("app/page.tsx")],"full-review");check([],"full-review"); });
test("missing and identical refs cannot authorize",()=>{for(const r of [reportReleaseRisk("main",head,[f("app/page.tsx")]),reportReleaseRisk(base,base,[f("app/page.tsx")]),inspectGit("main",head)]) { assert.equal(r.suggestedReview,"full-review");assert.equal(r.releaseAuthorized,false); }});
