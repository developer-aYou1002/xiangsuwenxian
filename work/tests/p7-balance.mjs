import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { track } from "../../src/catalog.ts";
import { restore, backup, advance } from "../../src/save.ts";
import { tick, travel } from "../../src/world.ts";
import { change, tiers } from "../../src/difficulty.ts";
import { price } from "../../src/fragments.ts";
import { manage, exchange } from "../../src/loot.ts";
import { rewardIndex } from "../../src/relicBook.ts";
const source = readFileSync("work/tests/party-save.json", "utf8");
function party() {
  const s = restore(source);
  s.paused = false;
  return s;
}
function play(s, seconds) {
  const copy = restore(backup(s));
  for (let n = 0; n < seconds * 10; n++) tick(s);
  advance(copy, copy.time + seconds * 1000);
  s.time = copy.time;
  assert.deepEqual(copy, s);
  restore(backup(s));
}
const unlocked = party();
for (let j = 0; j < 10; j++) {
  assert.ok(track(unlocked, j * 3));
  play(unlocked, 60);
  assert.ok(unlocked.conquests[j] > 0);
  assert.equal(unlocked.region, j + 1);
}
for (let rank = 0; rank <= 4; rank++) {
  const start = party();
  if (rank) assert.ok(change(start, rank, travel));
  const i = rank < 2 ? 0 : 30 + (rank - 2) * 3;
  assert.ok(track(start, i));
  const bins = Array.from({ length: 100 }, (_, p) => rewardIndex(start, p));
  for (let k = 0; k < 39; k++) {
    const count = bins.filter((n) => n === k).length;
    assert.equal(count, k < 3 ? 10 : rank >= 2 && k >= i && k < i + 3 ? 5 : 0);
  }
  const waves = [];
  for (let j = 0; j < 10; j++) {
    const s = restore(backup(start));
    s.seed = 17 + 7919 * j;
    play(s, 240);
    waves.push(s.conquests[0]);
    assert.ok(
      s.collected[i] || s.shards[i] >= price(i) || s.conquests[0] < price(i),
    );
    if (s.shards[i] >= price(i)) {
      if (s.bag.length === 72)
        assert.ok(s.bag.some((g) => manage(s, "scrap", g.id)));
      assert.ok(exchange(s, i));
      assert.ok(s.bag.at(-1).locked);
      restore(backup(s));
    }
  }
  console.log(
    tiers[rank],
    "240 秒首领次数",
    Math.min(...waves),
    Math.max(...waves),
  );
}
const s = party();
track(s, 0);
advance(s, s.time + 28800000);
assert.equal(restore(backup(s)).target, 1);
console.log("八小时", s.conquests[0], s.shards[0], s.bag.length);
