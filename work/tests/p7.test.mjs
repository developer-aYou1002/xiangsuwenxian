import { test } from "node:test";
import assert from "node:assert/strict";
import { fresh, tick } from "../../src/world.ts";
import { restore, backup } from "../../src/save.ts";
import { drop, manage } from "../../src/loot.ts";
import { catalog } from "../../src/catalog.ts";
test("十地首领专属灵装按入囊点亮，分解后读档仍保留", () => {
  const s = fresh();
  s.seed = 42;
  s.region = 1;
  for (let j = 0; j < 250 && !s.collected.slice(0, 3).every(Boolean); j++) {
    drop(s, true, 3);
    const g = s.bag[0];
    assert.ok(manage(s, "scrap", g.id));
  }
  assert.equal(
    s.collected.reduce((a, b) => a + b),
    3,
  );
  assert.match(catalog(restore(backup(s))), /篁影剑.*已集/);
});
import { track } from "../../src/catalog.ts";
import { readFileSync } from "node:fs";
import { advance } from "../../src/save.ts";
const veteran = () => ({
  ...restore(readFileSync("work/tests/party-save.json", "utf8")),
  paused: false,
});
test("追踪保留推进偏好，离线循环十地并锁定目标", () => {
  const s = veteran(),
    auto = s.auto;
  assert.ok(!track(s, 29));
  assert.ok(track(s, 0));
  advance(s, s.time + 180000);
  assert.ok(s.conquests[0] > 1);
  assert.equal(s.region, 1);
  assert.equal(restore(backup(s)).target, 1);
  assert.ok(track(s, 0));
  assert.equal(s.target, 0);
  assert.equal(s.auto, auto);
});
