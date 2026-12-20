import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import * as w from "../../src/world.ts";
import { advance, backup, restore } from "../../src/save.ts";
import { change, tiers } from "../../src/difficulty.ts";
import { raidTier } from "../../src/invasion.ts";
function load(i) {
  const s = restore(readFileSync("work/tests/party-save.json", "utf8"));
  s.paused = false;
  if (i !== s.rank) assert.ok(change(s, i, w.travel));
  return s;
}
for (const [i, name] of tiers.entries()) {
  const s = load(i);
  s.chainTower = true;
  assert.ok(w.climb(s));
  const offline = restore(backup(s));
  for (let j = 0; j < 1800; j++) w.tick(s);
  advance(offline, offline.time + 180000);
  s.time = offline.time;
  assert.deepEqual(s, offline);
  restore(backup(offline));
  const raid = load(i);
  assert.ok(w.raidGate(raid));
  const gold = raid.gold;
  for (let j = 0; j < 300 && raid.raidTicks; j++) w.tick(raid);
  assert.equal(raid.raidTicks, 0);
  assert.ok(raid.raidLast > 0);
  assert.equal(raid.gold - gold, 500 * raidTier(raid.raidLast));
  restore(backup(raid));
  console.log(name, s.peak, raid.raidLast, raid.raidPaid);
}
const hero = load(4);
assert.ok(w.cycle(hero, 2));
let ticks = 0;
while (hero.level < 8 && ticks < 288000) {
  w.tick(hero);
  ticks++;
  if (!hero.trial && w.breakthrough(hero)) restore(backup(hero));
}
console.log("重修秒数", ticks / 10, hero.level, hero.jade);
assert.equal(hero.level, 8);
assert.ok(w.cycle(hero, 2));
assert.equal(restore(backup(hero)).talents[2], 2);
