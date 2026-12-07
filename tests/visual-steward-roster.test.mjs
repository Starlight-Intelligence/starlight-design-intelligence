import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

test("visual-steward-roster.v1.json maps 6 distinct brands with Maker!=Critic and valid brand-pack paths", () => {
  const roster = JSON.parse(
    fs.readFileSync(path.join(root, "portfolio", "visual-steward-roster.v1.json"), "utf8")
  );
  assert.equal(roster.schema_version, "starlight.visual_steward_roster.v1");
  assert.equal(roster.stewards.length, 6);
  assert.equal(roster.loop_contract.stages.length, 5);
  assert.ok(roster.toolchain.length >= 4);

  const seenBrands = new Set();
  const seenDomains = new Set();
  for (const s of roster.stewards) {
    assert.ok(!seenBrands.has(s.brand_id), `duplicate brand ${s.brand_id}`);
    assert.ok(!seenDomains.has(s.domain), `duplicate domain ${s.domain}`);
    seenBrands.add(s.brand_id);
    seenDomains.add(s.domain);
    assert.notEqual(s.primary_builder, s.independent_critic);
    assert.ok(fs.existsSync(path.join(root, s.brand_pack)), `missing brand pack dir ${s.brand_pack}`);
  }
});
