import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as w from "../../src/world.ts";
import { advance, backup, restore } from "../../src/save.ts";
import { gateHit, spiritIndex } from "../../src/spire.ts";
const veteran = () => ({
  ...restore(readFileSync("work/tests/party-save.json", "utf8")),
  paused: false,
});
test("无尽塔跨十层、独立连战与读档", () => {
  assert.ok(!w.climb(w.fresh()));
  const s = veteran(),
    old = s.tower;
  s.chainTower = true;
  assert.ok(w.climb(s));
  const copy = restore(backup(s));
  for (let i = 0; i < 1800; i++) {
    w.tick(s);
    if (i % 50 === 0) restore(backup(s));
  }
  advance(copy, copy.time + 180000);
  s.time = copy.time;
  assert.deepEqual(copy, s);
  assert.ok(s.peak > 10);
  assert.equal(s.tower, old);
  for (const n of [9, 19, 29]) {
    const x = veteran();
    x.peak = n;
    w.climb(x);
    assert.ok(spiritIndex(x) >= 0);
    x.inner = 50;
    const hit = gateHit(x, 20);
    assert.ok(x.ward || hit > 20 || x.inner < 50);
    restore(backup(x));
  }
});
