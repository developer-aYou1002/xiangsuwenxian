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
test("六层破竹诀后排承伤，切关清空，不贯穿首领", () => {
  const s = w.fresh();
  s.skill[0] = 6;
  for (let i = 0; i < 12; i++) w.tick(s);
  assert.ok(s.pierced > 0);
  const loss = restore(backup(s)).pierced;
  for (let i = 0; i < 4; i++) w.tick(s);
  assert.equal(s.enemy, w.danger(s).hp - loss);
  w.travel(s, 0);
  assert.equal(s.pierced, 0);
  s.wave = 2;
  assert.equal(w.rearLimit(s), 0);
});
import { train, traits, strike } from "../../src/training.ts";
test("炼器、丹药、灵兽、经脉与融合有成本和效果", () => {
  const s = w.fresh();
  for (const k of ["pills", "pet", "craft", "book", "root", "cave", "meridian"])
    assert.ok(!train(s, k, 0));
  s.gold = 50000;
  s.ore = 8;
  s.herbs = 10;
  s.level = 2;
  s.unlocked = 4;
  for (let i = 0; i < 3; i++) assert.ok(train(s, "craft", i));
  assert.equal(traits(s).sets, 1);
  for (const k of ["pills", "pet", "root", "cave", "meridian"])
    assert.ok(train(s, k, 1));
  assert.equal(s.herbs, 0);
  for (const i of [0, 4]) {
    for (let n = 0; n < 3; n++) assert.ok(train(s, "book", i));
    assert.ok(train(s, "mount", i));
  }
  assert.ok(train(s, "fuse", 0));
  assert.equal(s.ore, 0);
  s.inner = 99;
  assert.equal(strike(s, 20, w.stats(s).hp), 44);
  assert.equal(s.inner, 0);
  assert.equal(s.poison, 6);
  assert.deepEqual(restore(backup(s)), s);
  assert.throws(() => restore(backup({ ...s, craft: [7, 1, 1] })));
});
