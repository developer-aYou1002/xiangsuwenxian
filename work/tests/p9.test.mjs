import { test } from "node:test";
import assert from "node:assert/strict";
import * as w from "../../src/world.ts";
import { leisure } from "../../src/pastime.ts";
import { advance, backup, restore } from "../../src/save.ts";
test("渔场解锁、暂停、离线、出售与防重领", () => {
  const s = w.fresh();
  assert.ok(!leisure(s, "lifeBank", 1));
  s.conquests[0] = 1;
  assert.ok(leisure(s, "lifeBank", 1));
  assert.ok(leisure(s, "lifeBegin", 0));
  assert.ok(!leisure(s, "lifeBank", 0));
  s.paused = true;
  advance(s, s.time + 20000);
  assert.ok(!leisure(s, "lifeTake", 0));
  s.paused = false;
  advance(s, s.time + 15000);
  const t = restore(backup(s));
  assert.ok(leisure(t, "lifeTake", 0));
  assert.ok(!leisure(t, "lifeTake", 0));
  const g = t.gold;
  assert.ok(leisure(t, "lifeSell", 1));
  assert.equal(t.gold, g + 110);
  assert.equal(t.caught[1], 2);
  assert.ok(!leisure(t, "lifeSell", 1));
});
test("采集互斥且特产加成只发给对应工种", () => {
  const s = w.fresh();
  for (const [k, name] of ["ore", "herbs", "timber"].entries()) {
    assert.ok(leisure(s, "lifeBegin", k + 1));
    assert.ok(!leisure(s, "lifeBegin", 0));
    advance(s, s.time + 15100);
    const n = s[name];
    assert.ok(leisure(s, "lifeTake", 0));
    assert.equal(restore(backup(s))[name] - n, k === 2 ? 5 : 2);
  }
});
import { smelt } from "../../src/smith.ts";
test("炼器足额扣料、优先低价鱼、实装且五阶封顶", () => {
  const s = w.fresh();
  assert.ok(!smelt(s, 0));
  s.timber = s.herbs = s.ore = 500;
  s.conquests[0] = 1;
  s.fish[0] = s.caught[0] = 1;
  s.fish[1] = s.caught[1] = 50;
  const b = w.stats(s);
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 5; j++) assert.ok(smelt(s, i));
    assert.ok(!smelt(s, i));
  }
  assert.equal(s.fish[0], 0);
  assert.equal(s.fish[1], 6);
  assert.deepEqual(w.stats(restore(backup(s))), {
    ...b,
    atk: b.atk + 20,
    def: b.def + 10,
    hp: b.hp + 125,
  });
});
import { weather, night, period } from "../../src/climate.ts";
test("天气与昼夜暂停、离线及读档一致", () => {
  const s = w.fresh();
  for (let i = 0; i < 12; i++) {
    assert.equal(weather(s), i % 5);
    assert.equal(night(restore(backup(s))), i % 6 >= 3);
    advance(s, s.time + 60000);
  }
  s.paused = true;
  advance(s, s.time + 3600000);
  assert.equal(period(s), 12);
});
