import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { restore, advance, backup } from "../../src/save.ts";
import { expand } from "../../src/legends.ts";
import { companions } from "../../src/journey.ts";
import { profiles, book } from "../../src/hearts.ts";
const veteran = () =>
  restore(readFileSync("work/tests/party-save.json", "utf8"));
test("十二人档案独立，未结识隐世人物不泄露", () => {
  const s = veteran();
  assert.equal(profiles.length, 12);
  assert.equal(new Set(profiles.map((p) => p[2])).size, 12);
  assert.ok(!book(s, "heart11").includes(companions[11][0]));
  expand(s);
  s.bond.fill(1);
  for (const [i, p] of profiles.entries())
    assert.ok(book(s, "heart" + i).includes(p[2]));
});
