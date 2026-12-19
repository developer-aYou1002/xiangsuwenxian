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
test("限定装备只在对应难度首领产出，追踪不可绕过难度", () => {
  for (let rank = 0; rank <= 4; rank++) {
    const s = veteran();
    s.rank = rank;
    s.seed = 357;
    s.bag = s.bag.filter(
      (g) =>
        g.locked ||
        s.outfit.includes(g.id) ||
        s.racks.includes(g.id) ||
        s.presets.includes(g.id),
    );
    assert.equal(track(s, 30), rank === 2);
    track(s, 0);
    for (let i = 0; i < 200; i++) drop(s, true, 3);
    for (let j = 2; j <= 4; j++)
      assert.equal(
        s.collected.slice(30 + (j - 2) * 3, 33 + (j - 2) * 3).some(Boolean),
        rank === j,
      );
    restore(backup(s));
  }
});
