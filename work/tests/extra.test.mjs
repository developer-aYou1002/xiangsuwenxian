import test from "node:test";
import assert from "node:assert/strict";
import * as w from "../../src/world.ts";
import * as j from "../../src/journey.ts";
import { backup, restore, advance } from "../../src/save.ts";
test("旧档兼容，外观随境界与收集解锁", () => {
  const old = w.fresh();
  for (const k in j.journey()) delete old[k];
  const s = restore(backup(old));
  assert.equal(j.look(s), 2);
  assert.ok(!j.choose(s, 4));
  s.level = 1;
  assert.equal(j.look(s), 1);
  s.level = 3;
  assert.equal(j.look(s), 3);
  s.found = [3, 3, 3];
  for (let i = 1; i <= 8; i++) {
    assert.ok(j.choose(s, i));
    assert.equal(j.look(restore(backup(s))), i);
  }
  assert.throws(() => restore(backup({ ...s, skin: 9 })));
});
test("双道友治疗、羁绊、法器、换阵与离线一致", () => {
  const s = w.fresh();
  assert.ok(!j.party(s, "invite", 0));
  s.gold = 5000;
  s.unlocked = 3;
  for (let i = 0; i < 3; i++) {
    for (let k = 0; k < 3; k++) assert.ok(j.party(s, "invite", i));
    assert.equal(j.party(s, "swap", i), i < 2);
  }
  s.hp = 10;
  assert.equal(j.assist(s, 100), 27);
  assert.equal(s.hp, 16);
  assert.ok(j.party(s, "gift", 0));
  assert.equal(j.assist(s, 100), 36);
  const a = restore(backup(s));
  advance(a, a.time + 60000);
  for (let k = 0; k < 600; k++) w.tick(s);
  s.time = a.time;
  assert.deepEqual(a, s);
  assert.ok(j.party(s, "swap", 0));
  assert.ok(j.party(s, "swap", 2));
  assert.throws(() => restore(backup({ ...s, team: [2, 2] })));
});
