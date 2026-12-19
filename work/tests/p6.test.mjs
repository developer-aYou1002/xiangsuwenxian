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
import { front } from "../../src/fronts.ts";
test("无尽失守保留战果，护送、限时及禁术分别结算", () => {
  for (const k of [2, 3, 4, 5]) {
    const s = veteran();
    assert.ok(front(s, k));
    assert.ok(!front(s, 2));
    if (k === 5) assert.ok(!castOrder(s, true));
    for (let j = 0; j < 4800 && s.venture; j++) {
      w.tick(s);
      if (j % 28 === 0) restore(backup(s));
    }
    assert.equal(s.venture, 0);
    assert.ok(s.runs[k - 2]);
    assert.equal(s.outcome, k === 2 ? 2 : 1);
    if (k === 2) assert.ok(s.endlessBest > 1);
  }
  const s = w.fresh();
  s.unlocked = 1;
  front(s, 4);
  for (let j = 0; j < 100 && s.venture; j++) w.tick(s);
  assert.equal(s.outcome, 2);
});
import { depart, chooseNode } from "../../src/labyrinth.ts";
test("浮屿分支、商人、祝福、宝箱结算、等待存档及撤离", () => {
  for (const route of [
    [1, 4, 3],
    [2, 3, 1],
  ]) {
    const s = veteran(),
      a = w.stats(s).atk,
      ore = s.ore;
    depart(s);
    for (const [j, i] of route.entries()) {
      const before = backup(s);
      w.tick(s);
      assert.equal(s.fork, 1);
      restore(before);
      assert.ok(chooseNode(s, "node", i));
      assert.ok(!chooseNode(s, "node", i));
      if (i === 1) {
        const n = s.purse;
        assert.ok(chooseNode(s, "barter", 1));
        assert.equal(s.purse, n - 35);
      }
      assert.ok(chooseNode(s, "boon", j));
      restore(backup(s));
      for (let k = 0; k < 500 && s.venture && !s.fork; k++) w.tick(s);
    }
    assert.equal(s.delves, 1);
    assert.equal(s.ore, ore + (route[0] === 2 ? 3 : 0));
    assert.equal(w.stats(s).atk, a + 2);
    assert.equal(s.force, 0);
  }
});
import { arrange, marchEnemy } from "../../src/layout.ts";
import { finish } from "../../src/surge.ts";
test("五路布阵、地形预算、狼群、焰阵、风险报酬与撤离清理", () => {
  const s = veteran();
  depart(s);
  chooseNode(s, "node", 2);
  for (const j of [0, 1, 1]) assert.ok(arrange(s, "tile", j));
  assert.ok(!arrange(s, "tile", 2));
  arrange(s, "pack", 2);
  const n = s.purse;
  chooseNode(s, "boon", 1);
  assert.ok(!arrange(s, "pack", 1));
  s.march.fill(162, 0, 3);
  const hp = s.swarm[1];
  for (let i = 0; i < 3; i++) marchEnemy(s, i);
  assert.deepEqual(s.march.slice(0, 3), [160, 156, 151]);
  assert.ok(s.swarm[1] < hp);
  for (let t = 0; t < 400 && !s.fork; t++) w.tick(s);
  assert.equal(s.purse, n + 30);
  assert.ok(!s.tiles.some(Boolean) && !s.packs.some(Boolean));
  finish(s, 3);
  assert.equal(s.inscriptions + s.cache + s.purse, 0);
  restore(backup(s));
});
import { manageGuild } from "../../src/guild.ts";
test("开宗、派遣、特长、扩建、召回、名称校验与离线交差", () => {
  const s = veteran(),
    sect = s.sect;
  const act = (a, i = 0, n = "听雪宗") => manageGuild(s, a, i, n);
  assert.ok(!act("found", 0, "<img>"));
  assert.ok(act("found"));
  assert.ok(!act("found"));
  assert.equal(s.sect, sect);
  assert.ok(act("recruit") && act("recruit"));
  assert.ok(!act("recruit") && !act("expand"));
  assert.ok(act("send", 0) && act("send", 4));
  assert.ok(!act("send", 2) && !act("report"));
  assert.ok(act("recall", 1) && act("send", 4));
  advance(s, s.time + 60000);
  const a = s.herbs,
    b = s.ore;
  assert.ok(act("report") && act("report", 1));
  assert.equal(s.herbs - a, 12);
  assert.equal(s.ore - b, 10);
  assert.ok(!act("report") && act("expand") && act("recruit"));
  restore(backup(s));
  s.house = "<script>";
  assert.throws(() => restore(backup(s)));
});
import { tend } from "../../src/garden.ts";
test("灵田、炼丹扣料、暂停、离线计时、收丹效果和领取防重", () => {
  const s = veteran();
  assert.ok(!tend(s, "plant", 0));
  manageGuild(s, "found", 0, "朝阳门");
  assert.ok(tend(s, "plant", 1) && tend(s, "plant", 3));
  assert.ok(!tend(s, "plant", 0) && !tend(s, "plant", 4));
  s.paused = true;
  advance(s, s.time + 100000);
  assert.ok(!tend(s, "pick", 0));
  s.paused = false;
  advance(s, s.time + 75000);
  assert.ok(tend(s, "pick", 0) && tend(s, "pick", 1));
  assert.ok(!tend(s, "pick", 1));
  const herbs = s.herbs;
  assert.ok(tend(s, "mix", 2));
  assert.equal(s.herbs, herbs - 12);
  assert.equal(s.lotus, 0);
  assert.ok(!tend(s, "mix", 0) && !tend(s, "bottle", 0));
  restore(backup(s));
  advance(s, s.time + 60000);
  const a = w.stats(s).atk;
  assert.ok(tend(s, "bottle", 0));
  assert.equal(w.stats(s).atk, a + 1);
  assert.ok(!tend(s, "bottle", 0));
  tend(s, "mix", 0);
  advance(s, s.time + 20000);
  const n = s.medicine;
  tend(s, "bottle", 0);
  assert.equal(s.medicine, n + 5);
});
import { defend } from "../../src/mountain.ts";
test("筑阵资源、留守加成、阵法切换、守山与兽潮联动", () => {
  const s = veteran();
  assert.ok(!defend(s, "buildWard", 0));
  manageGuild(s, "found", 0, "问仙宗");
  for (let i = 0; i < 2; i++) manageGuild(s, "recruit", 0);
  manageGuild(s, "send", 1);
  const blank = structuredClone(s),
    ore = s.ore;
  assert.ok(defend(s, "buildWard", 0));
  assert.equal(s.ore, ore - 4);
  assert.ok(!defend(s, "buildWard", 0));
  const team = structuredClone(s);
  surge(blank, 20);
  surge(team, 20);
  assert.ok(team.fortMax > blank.fortMax + 50);
  defend(s, "stance", 2);
  assert.ok(defend(s, "guardHill", 0));
  assert.equal(s.wardens, 1);
  assert.equal(s.force, Math.ceil(blank.force * 1.2) + 5);
  assert.ok(!defend(s, "stance", 1));
  for (let i = 0; i < 500 && s.venture; i++) {
    w.tick(s);
    if (i % 10 === 0) restore(backup(s));
  }
  assert.equal(s.defenses, 1);
  assert.match(summary(restore(backup(s))), /灵砂 \+15 · 声望 \+5/);
  assert.throws(() => restore(backup({ ...s, spoils: [76, 0, 0, 0, 0] })));
  assert.equal(s.renown, 5);
  assert.equal(s.guardWave + s.wardens, 0);
  assert.ok(manageGuild(s, "expand", 0));
  assert.ok(defend(s, "buildWard", 0));
  defend(s, "stance", 3);
  surge(s, 20);
  s.fort -= 100;
  s.clockwise = 19;
  const hp = s.fort;
  w.tick(s);
  assert.ok(s.fort > hp);
});
import { summary } from "../../src/surge.ts";
test("无尽撤离累计已发铜钱，第二轮独立结算并可读档", () => {
  const s = veteran(),
    gold = s.gold;
  assert.ok(front(s, 2));
  for (let i = 0; i < 1200 && s.depth < 2; i++) w.tick(s);
  assert.equal(s.gold - gold, 30);
  finish(s, 3);
  assert.equal(s.gold - gold, 30);
  assert.match(summary(s), /铜钱 \+30/);
  assert.ok(front(s, 3));
  for (let i = 0; i < 1200 && s.venture; i++) w.tick(s);
  assert.match(summary(restore(backup(s))), /铜钱 \+100 · 玄铁 \+12/);
});
