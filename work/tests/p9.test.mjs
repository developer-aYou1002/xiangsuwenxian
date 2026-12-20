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
import { pathHit } from "../../src/paths.ts";
test("雷链及冰法天气增伤不影响散修", () => {
  for (const path of [0, 4, 7]) {
    const hit = (i) => {
      const s = w.fresh();
      s.path = path;
      s.elapsedTicks = 600 * i;
      return pathHit(s, 100, false, 100, [0, 0, 0, 0, 0, 0, 0, 0]);
    };
    const b = hit(0);
    for (let i = 1; i <= 4; i++) {
      const n =
        path === 4
          ? [0, 12, 25, 0, 0][i]
          : path === 7
            ? [0, 0, 0, 25, 12][i]
            : 0;
      assert.equal(hit(i).amount, Math.floor((b.amount * (100 + n)) / 100));
      assert.equal(hit(i).area, Math.floor((b.area * (100 + n)) / 100));
    }
  }
});
import { readFileSync } from "node:fs";
const veteran = () =>
  restore(readFileSync("work/tests/party-save.json", "utf8"));
test("隐藏首领昼间锁定，夜间开战跨昼击败，撤退可重试", () => {
  const s = veteran();
  s.paused = false;
  advance(s, s.time + (3600 - (s.elapsedTicks % 3600)) * 100);
  assert.ok(!w.moonGate(s));
  advance(s, s.time + 180000);
  assert.ok(w.moonGate(s));
  assert.ok(w.moonGate(s));
  assert.ok(!s.nightRun);
  advance(s, s.time + 179900);
  assert.ok(w.moonGate(s));
  const ruins = s.ruins;
  w.tick(s);
  const t = restore(backup(s));
  assert.ok(!night(t));
  advance(t, t.time + 90000);
  assert.equal(t.moonWins, 1);
  assert.equal(t.ruins, ruins);
  assert.equal(t.timber, 8);
  restore(backup(t));
});
import { trade } from "../../src/peddler.ts";
test("云商拒绝赊购、过期订单、跨档重复和离场交易", () => {
  const s = w.fresh();
  assert.ok(!trade(s, 3));
  const t = veteran();
  t.paused = false;
  const code = () => 3 * (Math.floor(t.elapsedTicks / 1200) + 1);
  advance(t, t.time + (1200 - (t.elapsedTicks % 1200)) * 100);
  const id = code(),
    g = t.gold;
  assert.ok(trade(t, id));
  assert.ok(g > t.gold);
  assert.ok(!trade(restore(backup(t)), id));
  advance(t, t.time + 60000);
  assert.ok(!trade(t, id + 1));
  advance(t, t.time + 60000);
  assert.ok(!trade(t, id + 1));
  assert.ok(trade(t, code()));
  restore(backup(t));
});
test("十个区域均可垂钓、入册、出售且不会改变战场", () => {
  const s = w.fresh();
  for (let i = 0; i < 10; i++) {
    if (i) s.conquests[i - 1] = 1;
    assert.ok(leisure(s, "lifeBank", i));
    assert.ok(leisure(s, "lifeBegin", 0));
    advance(s, s.time + 15000);
    const stage = s.stage;
    assert.ok(leisure(s, "lifeTake", 0));
    assert.equal(s.fish[i], 2 + Math.floor(i / 3));
    assert.ok(leisure(s, "lifeSell", i));
    assert.equal(s.stage, stage);
    assert.equal(s.region, 0);
  }
  assert.equal(restore(backup(s)).caught.filter(Boolean).length, 10);
});
test("旧档自动补齐生活数据，损坏的库存、等级、夜猎与商人记录被拒绝", () => {
  const s = veteran();
  assert.equal(s.caught.length, 10);
  assert.equal(s.visitStamp, 0);
  for (const patch of [
    { bank: 10 },
    { outing: 1, dueAt: s.elapsedTicks + 151 },
    { fish: Array(10).fill(5) },
    { implementsRank: [6, 0, 0] },
    { nightRun: 1 },
    { purchases: [1, 0, 0] },
    { visitStamp: 200000 },
  ]) {
    assert.throws(() => restore(backup({ ...s, ...patch })));
  }
});
test("离线八小时后只领取一次采集，商人刷新并保持昼夜一致", () => {
  const s = veteran();
  s.paused = false;
  assert.ok(leisure(s, "lifeBegin", 3));
  const start = s.elapsedTicks;
  const copy = restore(backup(s));
  const before = copy.timber;
  advance(copy, copy.time + 9 * 3600000);
  assert.equal(copy.elapsedTicks, start + 288000);
  assert.equal(weather(copy), weather(s));
  assert.equal(night(copy), night(s));
  assert.ok(leisure(copy, "lifeTake", 0));
  assert.equal(copy.timber, before + 5);
  assert.ok(!leisure(copy, "lifeTake", 0));
  advance(copy, copy.time + (1200 - (copy.elapsedTicks % 1200)) * 100);
  const order = (Math.floor(copy.elapsedTicks / 1200) + 1) * 3;
  assert.ok(!trade(copy, order - 3));
  assert.ok(trade(copy, order));
  restore(backup(copy));
});
test("夜间追猎同一夜不能重复结算，也不推进试炼塔或无尽塔", () => {
  const s = veteran();
  s.paused = false;
  advance(s, s.time + (3600 - (s.elapsedTicks % 3600) + 1800) * 100);
  const floor = s.tower,
    peak = s.peak;
  assert.ok(w.moonGate(s));
  advance(s, s.time + 75000);
  assert.equal(s.moonWins, 1);
  assert.equal(s.tower, floor);
  assert.equal(s.peak, peak);
  assert.ok(night(s));
  assert.ok(!w.moonGate(s));
});
