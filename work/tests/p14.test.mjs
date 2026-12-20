import { journeyPage } from "../../src/roamPanel.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { restore, advance, backup } from "../../src/save.ts";
import { fly, here, sign, season, flying } from "../../src/roam.ts";
const veteran = () =>
  restore(readFileSync("work/tests/party-save.json", "utf8"));
test("御剑遵循解锁、暂停与离线，地图轮换", () => {
  const s = veteran();
  assert.ok(!fly(s, 1));
  s.conquests[0] = 1;
  assert.ok(fly(s, 1));
  assert.ok(!fly(s, 0));
  advance(s, s.time + 4000);
  assert.ok(flying(s));
  s.paused = false;
  advance(s, s.time + 3000);
  assert.ok(here(restore(backup(s)), 1));
  advance(s, s.time + 87000);
  assert.equal(sign(s, 1), 2);
  s.landing = 9;
  assert.throws(() => restore(backup(s)));
});
import { enlist, breathe } from "../../src/frontier.ts";
import { danger } from "../../src/world.ts";
test("兽潮接战、离线结算、同轮不可重领，复苏修为翻倍", () => {
  const s = veteran();
  assert.ok(enlist(s, 0));
  assert.equal(s.groupSize, 5);
  restore(backup(s));
  s.paused = false;
  advance(s, s.time + 40000);
  assert.equal(s.kings, 1);
  assert.ok(!enlist(s, 0));
  advance(s, s.time + 50000);
  const t = structuredClone(s),
    xp = s.xp;
  assert.ok(breathe(s, 0));
  assert.ok(!breathe(s, 0));
  advance(s, s.time + 10000);
  advance(t, t.time + 10000);
  assert.ok(t.xp > xp);
  assert.equal(s.xp - xp, 2 * (t.xp - xp));
  restore(backup(s));
});
import { take, unlockSeal, rune } from "../../src/finds.ts";
import { stats } from "../../src/world.ts";
test("异宝单轮限取、过期拒绝、错印重置和遗迹封顶", () => {
  const s = veteran(),
    atk = stats(s).atk;
  s.elapsedTicks = 1800;
  journeyPage(s, "lifeRoam0-take0", 2);
  assert.equal(stats(s).atk, atk);
  assert.ok(take(s, 0, 0));
  assert.ok(!take(s, 0, 1));
  assert.equal(stats(s).atk, atk + 4);
  s.elapsedTicks = 2700;
  assert.ok(!take(s, 0, 0));
  const next = () => unlockSeal(s, 0, (rune(s, 0) + 1) % 5);
  next();
  assert.ok(!unlockSeal(s, 0, rune(s, 0)));
  assert.equal(s.sealStep, 0);
  next();
  next();
  next();
  assert.ok(!next());
  assert.equal(restore(backup(s)).excavations, 1);
});
import { relief } from "../../src/frontier.ts";
test("魔将入侵与宗门救援互斥结算", () => {
  const s = veteran();
  s.elapsedTicks = 3600;
  assert.ok(!enlist(s, 0));
  assert.ok(enlist(s, 0, 4));
  s.paused = false;
  advance(s, s.time + 35000);
  assert.equal(s.repelled, 1);
  assert.ok(!enlist(s, 0, 4));
  s.elapsedTicks = 7200;
  const h = s.herbs;
  s.timber = 0;
  assert.ok(!relief(s, 0, false));
  assert.ok(relief(s, 0, true));
  assert.equal(s.herbs, h - 12);
  assert.ok(!relief(s, 0, true));
  assert.equal(restore(backup(s)).rescues, 1);
});
import { bid } from "../../src/auction.ts";
test("出价只扣差价、跨轮成交、退款与读档不重复", () => {
  for (const win of [false, true]) {
    const s = veteran();
    s.elapsedTicks = 4500;
    const t = structuredClone(s);
    assert.ok(bid(s, 0, 400));
    assert.ok(!bid(s, 0, 400));
    if (win) assert.ok(bid(s, 0, 1200));
    assert.equal(t.gold - s.gold, s.escrow);
    advance(s, s.time + 90000);
    assert.equal(s.bidRound, 6);
    s.paused = t.paused = false;
    advance(s, s.time + 91000);
    advance(t, t.time + 91000);
    assert.equal(t.gold - s.gold, win ? 1200 : 0);
    assert.equal(s.jade - t.jade, win ? 4 : 0);
    assert.equal(restore(backup(s)).escrow, 0);
    assert.equal(s.farmGold, t.farmGold);
  }
});
import { gather, mine } from "../../src/forage.ts";
test("采集时间门槛、离线入库和星核争夺截止", () => {
  const s = veteran();
  s.elapsedTicks = 6181;
  assert.ok(!gather(s, 0, 1));
  s.elapsedTicks--;
  const timber = s.timber;
  assert.ok(gather(s, 0, 1));
  assert.ok(!gather(s, 0, 0));
  s.paused = false;
  advance(s, s.time + 12000);
  assert.equal(s.timber, timber + 12);
  const t = restore(backup(s));
  assert.ok(mine(s, 0, true));
  assert.ok(!mine(s, 0, false));
  t.elapsedTicks += 550;
  assert.ok(!mine(t, 0, true));
  assert.ok(mine(t, 0, false));
  restore(backup(t));
});
import { whereabouts, encounterNpc, asking } from "../../src/wayfarers.ts";
test("恩怨跨轮保留、拒售、赔礼、折扣与限购，行踪随解锁改变", () => {
  const s = veteran();
  assert.ok(encounterNpc(s, 0, "cross0"));
  assert.ok(!encounterNpc(s, 0, "cross0"));
  s.elapsedTicks = 900;
  encounterNpc(s, 0, "cross0");
  s.elapsedTicks = 8100;
  assert.ok(!encounterNpc(s, 0, "trade0"));
  assert.ok(encounterNpc(s, 0, "peace0"));
  assert.ok(encounterNpc(s, 0, "trade0"));
  assert.ok(!encounterNpc(s, 0, "trade1"));
  s.elapsedTicks = 9000;
  assert.ok(encounterNpc(s, 0, "help0"));
  assert.equal(asking(s, 0), 500);
  restore(backup(s));
  s.conquests[0] = 1;
  assert.equal(whereabouts(s, 0), 1);
  assert.ok(!encounterNpc(s, 0, "help0"));
});
import { travel, tick } from "../../src/world.ts";
test("跨轮保留入场战斗、退场清理、所有十地事件取址", () => {
  for (let j = 0; j < 10; j++) {
    const s = veteran();
    s.conquests.fill(1);
    s.landing = s.depart = j;
    s.elapsedTicks = (10 - j) * 900 + 899;
    assert.ok(enlist(s, j));
    s.paused = false;
    tick(s);
    assert.equal(restore(backup(s)).fieldRound, 11 - j);
    assert.ok(travel(s, s.stage));
    assert.equal(s.fieldRound, 0);
    assert.equal(s.kings, 0);
    assert.equal(new Set(s.conquests.map((_, k) => sign(s, k))).size, 10);
  }
});
test("拒绝伪造冻结款、采集、跨轮命令和非法恩怨", () => {
  for (const edits of [
    { escrow: 500 },
    { cropDue: 1 },
    { metAt: [3, 0, 0, 0] },
    { auraUntil: 2 },
    { fieldRound: 1 },
    { keepsakes: [1, 0, 0] },
  ]) {
    const s = Object.assign(veteran(), edits);
    assert.throws(() => restore(backup(s)));
  }
});
