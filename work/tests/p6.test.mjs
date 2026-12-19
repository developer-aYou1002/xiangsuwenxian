import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as w from "../../src/world.ts";
import { advance, restore, backup } from "../../src/save.ts";
import { surge, castOrder, sizes } from "../../src/surge.ts";
const veteran = () => ({
  ...restore(readFileSync("work/tests/party-save.json", "utf8")),
  paused: false,
});
test("兽潮逐只推进、冻结、独立结算和离线一致", () => {
  for (const n of sizes) {
    const s = veteran(),
      gold = s.gold;
    assert.ok(surge(s, n));
    assert.equal(s.swarm.filter(Boolean).length, n);
    assert.ok(
      !w.travel(s, 0) && !w.challenge(s, 1) && !w.breakthrough(s, true),
    );
    assert.ok(castOrder(s, true));
    assert.ok(!castOrder(s, true));
    const start = s.march.slice();
    w.tick(s);
    assert.deepEqual(start, s.march);
    const copy = restore(backup(s));
    let k = 0;
    while (s.venture && k < 600) {
      w.tick(s);
      k++;
    }
    advance(copy, copy.time + 100 * k);
    s.time = copy.time;
    assert.deepEqual(copy, s);
    assert.equal(s.defended, n);
    assert.equal(s.gold, gold + n);
  }
  const s = w.fresh();
  assert.ok(!surge(s, 20));
  s.unlocked = 1;
  assert.ok(surge(s, 50));
  s.assist = false;
  for (let i = 0; i < 400 && s.venture; i++) w.tick(s);
  assert.equal(s.outcome, 2);
  assert.equal(s.prize, 0);
});
