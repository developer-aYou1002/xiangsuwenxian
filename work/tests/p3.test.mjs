import test from "node:test";
import assert from "node:assert/strict";
import * as w from "../../src/world.ts";
import { advance, backup, restore } from "../../src/save.ts";
import { queue, heroInterval } from "../../src/heroSkills.ts";
test("独立攻速、手动排队与自动冷却，暂停不推进", () => {
  const s = w.fresh();
  s.skill[2] = 12;
  assert.equal(heroInterval(s), 10);
  queue(s, 0);
  s.paused = true;
  w.tick(s);
  assert.equal(s.elapsedTicks, 0);
  s.paused = false;
  for (let n = 0; n < 12; n++) w.tick(s);
  assert.equal(s.casts, 1);
  assert.equal(s.heroCD[0], 40);
  assert.ok(!queue(s, 0));
  s.autoCast = true;
  const b = restore(backup(s));
  advance(b, s.time + 60000);
  for (let n = 0; n < 600; n++) {
    w.tick(s);
    restore(backup(s));
  }
  s.time = b.time;
  assert.deepEqual(b, s);
  assert.ok(s.casts > 1);
});
