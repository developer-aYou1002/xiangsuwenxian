import { test } from "node:test";
import assert from "node:assert/strict";
import * as w from "../../src/world.ts";
test("初始角色会败退，重新刷怪且保留收益", () => {
  const s = w.fresh();
  for (let i = 0; i < 600 && !s.deaths; i++) w.tick(s);
  assert.equal(s.deaths, 1);
  assert.equal(s.wave, 0);
  assert.equal(s.hp, 100);
  assert.ok(s.xp > 0);
  assert.equal(s.found[0], 1);
  assert.ok(w.equip(s, 0, 1));
  assert.equal(w.stats(s).atk, 16);
});
test("限制跨关、超支、未获得装备，暂停冻结战斗", () => {
  const s = w.fresh();
  s.paused = true;
  const before = structuredClone(s);
  assert.ok(!w.travel(s, 1));
  assert.ok(!w.breakthrough(s));
  assert.ok(!w.equip(s, 1, 2));
  assert.ok(!w.improve(s, "skill", 1));
  w.tick(s);
  assert.deepEqual(s, before);
});
test("真实收益足够从零通关，末关可重打", () => {
  const s = w.fresh();
  for (let i = 0; i < 72000 && s.clears < 2; i++) {
    if (!w.tick(s)) continue;
    w.breakthrough(s);
    for (let j = 0; j < 3; j++) {
      w.equip(s, j, s.found[j]);
      w.improve(s, "skill", j);
      w.improve(s, "forge", j);
    }
  }
  assert.equal(s.clears, 2);
  assert.equal(s.unlocked, 11);
  assert.ok(s.gold >= 0);
  assert.deepEqual(s.found, [3, 3, 3]);
});
test("关闭自动推进，仍解锁下一关", () => {
  const s = w.fresh();
  s.auto = false;
  s.level = 6;
  for (let i = 0; i < 400 && !s.unlocked; i++) w.tick(s);
  assert.equal(s.stage, 0);
  assert.equal(s.unlocked, 1);
});
