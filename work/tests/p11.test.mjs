import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as w from "../../src/world.ts";
import { advance, backup, restore } from "../../src/save.ts";
import { develop, routes } from "../../src/branches.ts";
const veteran = () =>
  restore(readFileSync("work/tests/party-save.json", "utf8"));
test("每条天赋有独立可触发效果", () => {
  assert.equal(routes.length, 24);
  for (let i = 0; i < 24; i++) {
    const s = veteran();
    s.path = 1 + Math.floor(i / 3);
    s.nodes[i] = 1;
    s.hp = 20;
    s.inner = 0;
    s.spirit = 1;
    s.pet = 4;
    s.rebound = 5;
    s.poison = 2;
    s.barrier = 0;
    assert.ok(
      [3, 4].some((n) => {
        s.charges = n;
        const r = develop(s, 100, true, 100);
        return (
          r.hit ||
          r.area ||
          s.hp !== 20 ||
          s.barrier ||
          s.poison !== 2 ||
          s.inner
        );
      }),
      routes[i][0],
    );
  }
});
import { points, invest, wash } from "../../src/branches.ts";
test("天赋独立、进度授点、封顶、洗点和非法存档", () => {
  const s = w.fresh();
  s.path = 1;
  assert.ok(invest(s, 0));
  assert.ok(!invest(s, 1));
  s.gold = 0;
  assert.ok(!wash(s));
  s.path = 2;
  assert.ok(invest(s, 0));
  s.gold = 100;
  assert.ok(wash(s));
  assert.equal(s.gold, 0);
  assert.equal(restore(backup(s)).nodes[0], 1);
  s.nodes[1] = 1;
  assert.throws(() => restore(backup(s)));
  const t = veteran();
  assert.equal(points(t), 5);
  t.path = 3;
  for (let i = 0; i < 3; i++) assert.ok(invest(t, 2));
  assert.ok(!invest(t, 2));
});
import { prime, fuse } from "../../src/infusion.ts";
test("元素附着、持续、冷却及清场", () => {
  for (let k = 1; k <= 8; k++) {
    const s = w.fresh();
    s.formula = k;
    s.hp = 50;
    prime(s);
    s.elapsedTicks = 41;
    fuse(s, 100, 100);
    assert.equal(s.bursts, 0);
    const r = fuse(s, 100, 100);
    assert.equal(s.bursts, 1);
    assert.ok(r.area || r.hit || s.sealNext || s.hp > 50);
    fuse(s, 100, 100);
    assert.equal(s.bursts, 1);
    w.spawn(s);
    assert.equal(s.reacted, 0);
    restore(backup(s));
  }
});
import { editOrder, decide } from "../../src/orders.ts";
import { activate } from "../../src/heroSkills.ts";
test("条件与优先级、冷却跳过、停用和手动优先", () => {
  const s = w.fresh();
  editOrder(s, "studyToggle", 0);
  s.hp = 30;
  s.wave = 3;
  s.casting = true;
  assert.equal(decide(s, 100, 100), 1);
  editOrder(s, "studyUp", 1);
  assert.equal(decide(s, 100, 100), 2);
  s.heroCD[2] = 2;
  assert.equal(decide(s, 100, 100), 1);
  editOrder(s, "studyOn", 1);
  assert.equal(decide(s, 100, 100), 0);
  s.queued = 2;
  activate(s, 100, 10);
  assert.equal(s.lastCast, 2);
  assert.ok(restore(backup({ ...s, wave: 0, casting: false })).customCast);
});
import { saveDeck, deploy, reserved } from "../../src/decks.ts";
test("五套阵容保留配置，副本禁切且不回溯资源与冷却", () => {
  const s = veteran();
  s.path = 4;
  s.formula = 3;
  invest(s, 0);
  const ids = [...s.outfit, ...s.racks].filter(Boolean);
  for (let i = 0; i < 5; i++) assert.ok(saveDeck(s, i));
  const t = restore(backup(s));
  t.path = 2;
  t.formula = 0;
  t.heroCD[0] = 12;
  t.gold--;
  const g = t.gold;
  t.mode = 1;
  assert.ok(!deploy(t, 0));
  t.mode = 0;
  assert.ok(deploy(t, 0));
  assert.equal(t.gold, g);
  assert.equal(t.heroCD[0], 12);
  assert.equal(t.path, 4);
  assert.equal(t.formula, 3);
  for (const id of ids) assert.ok(reserved(t, id));
  assert.ok(backup(t).length < 50000);
  t.dayBuild = "{}";
  assert.throws(() => restore(backup(t)));
});
import { measure, drillPage } from "../../src/drills.ts";
test("演武场可重复且不影响真实进度", () => {
  const s = veteran(),
    old = backup(s);
  const a = measure(s, 1);
  assert.equal(backup(s), old);
  assert.ok(a[0] > 0);
  assert.deepEqual(measure(s, 1), a);
  drillPage(s, "studyRun", 1);
  drillPage(s, "studyRun", 5);
  assert.deepEqual(restore(backup(s)).priorDrill, a);
  assert.ok(s.recentDrill[0] > a[0]);
});
import { recap } from "../../src/review.ts";
test("自然败退记录留存并可复盘", () => {
  const s = w.fresh();
  for (let j = 0; j < 10000 && !s.deaths; j++) w.tick(s);
  assert.ok(s.deaths);
  assert.ok(s.trailLost.some(Boolean));
  assert.equal(s.trailLost.at(-2), 0);
  assert.match(recap(restore(backup(s))), /致命一击/);
});
import { charged, exploit, punish } from "../../src/pressure.ts";
test("高难破阵时序、反制与两秒窗口", () => {
  for (let i = 0; i < 5; i++) {
    const s = veteran();
    s.rank = i;
    s.wave = 3;
    w.spawn(s);
    s.phase = 12;
    s.round = 8 - i;
    assert.equal(charged(s), i >= 2);
    assert.equal(
      punish(s, 100),
      i < 2 ? 100 : Math.ceil(100 * (1 + 0.1 * (i - 1))),
    );
    s.sealNext = true;
    assert.equal(punish(s, 100), i < 2 ? 100 : 60);
    assert.equal(exploit(s, 100), i < 2 ? 100 : 125);
    w.spawn(s);
    assert.equal(s.breach, 0);
  }
});
import { change } from "../../src/difficulty.ts";
import { switchPath } from "../../src/paths.ts";
import { manage } from "../../src/loot.ts";
test("魔修三阶献祭不得产生负治疗，在线与离线一致", () => {
  const s = veteran();
  s.paused = false;
  switchPath(s, 3);
  s.formula = 3;
  editOrder(s, "studyToggle", 0);
  for (const k of [0, 0, 2, 2, 2]) assert.ok(invest(s, k));
  if (s.rank !== 1) assert.ok(change(s, 1, w.travel));
  w.travel(s, 11);
  s.auto = false;
  const other = restore(backup(s));
  for (let j = 0; j < 1800; j++) {
    w.tick(s);
    assert.ok(s.totals.every((n) => n >= 0));
    if (j % 100 === 0) restore(backup(s));
  }
  advance(other, other.time + 180000);
  s.time = other.time;
  assert.deepEqual(s, other);
});
test("整队天赋重配按需收费，余额不足无半切换，预设引用不可分解", () => {
  const s = veteran();
  s.path = 1;
  invest(s, 1);
  assert.ok(manage(s, "recommend", 0));
  const item = s.bag.find((g) => s.outfit.includes(g.id));
  assert.ok(item);
  assert.ok(saveDeck(s, 0));
  manage(s, "don", item.id);
  item.locked = false;
  assert.ok(!s.outfit.includes(item.id));
  manage(s, "scrap", item.id);
  assert.ok(s.bag.includes(item));
  assert.ok(invest(s, 0));
  s.gold = 99;
  const before = backup(s);
  assert.ok(!deploy(s, 0));
  assert.equal(backup(s), before);
  s.gold = 100;
  assert.ok(deploy(s, 0));
  assert.equal(s.gold, 0);
  assert.ok(s.outfit.includes(item.id));
  assert.equal(s.nodes[0], 0);
  assert.equal(s.nodes[1], 1);
  assert.ok(deploy(s, 0));
  assert.equal(s.gold, 0);
});
test("一小时离线保留天赋、阵容、复盘及模拟记录", () => {
  const s = veteran();
  s.paused = false;
  s.path = 4;
  s.formula = 1;
  editOrder(s, "studyToggle", 0);
  invest(s, 0);
  for (let i = 0; i < 5; i++) saveDeck(s, i);
  drillPage(s, "studyRun", 1);
  drillPage(s, "studyRun", 5);
  advance(s, s.time + 3600000);
  const raw = backup(s);
  assert.ok(Buffer.byteLength(raw) < 50000);
  const t = restore(raw);
  assert.ok(t.bursts);
  assert.ok(t.trailLast.some(Boolean));
  assert.ok(t.recentDrill[0]);
  assert.ok(deploy(t, 4));
  assert.equal(t.nodes[9], 1);
});
