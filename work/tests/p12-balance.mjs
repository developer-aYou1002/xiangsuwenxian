import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { restore, backup, advance, limit } from "../../src/save.ts";
import { tiers, change } from "../../src/difficulty.ts";
import { travel } from "../../src/world.ts";
import { imbue, legends } from "../../src/umbral.ts";
import { manage } from "../../src/loot.ts";
const raw = readFileSync(
  process.argv[2] ?? "work/tests/party-save.json",
  "utf8",
);
const base = restore(raw);
base.paused = false;
advance(base, base.time + 130000);
assert.ok(base.blackOre >= 5);
let runs = 0;
for (const [id] of legends.entries()) {
  for (const [rank] of tiers.entries()) {
    const s = structuredClone(base);
    if (s.rank !== rank) assert.ok(change(s, rank, travel));
    const g = s.bag.find((v) => !v.dark);
    assert.ok(imbue(s, g, id + 1));
    manage(s, "don", g.id);
    assert.ok(s.outfit.includes(g.id));
    s.keepPath = 1;
    s.restrictDrops = true;
    s.seekStat = 1;
    s.seekValue = 4;
    const copy = structuredClone(s);
    for (let i = 0; i < 180; i++) advance(s, s.time + 1000);
    advance(copy, copy.time + 180000);
    assert.deepEqual(copy, s);
    assert.deepEqual(restore(backup(copy)).bag, s.bag);
    assert.ok(s.bag.some((v) => v.id === g.id && v.dark === id + 1));
    runs++;
  }
}
const res = advance(base, base.time + limit * 2);
assert.equal(res.seconds, 28800);
assert.equal(base.farmTicks, 289300);
assert.equal(
  base.bagged + base.smelted,
  base.lootGrades.reduce((a, b) => a + b),
);
assert.deepEqual(restore(backup(base)).bossKills, base.bossKills);
console.log(
  "P12",
  runs,
  "pairs OK",
  res,
  base.bagged,
  base.smelted,
  base.bossDark.reduce((a, b) => a + b),
);
