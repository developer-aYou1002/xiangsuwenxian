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
import { standings } from "../../src/boards.ts";
test("三榜记录实战扣血、最高塔层、末关最快时间，撤退不记通关", () => {
  const s = veteran();
  w.travel(s, 11);
  assert.ok(!s.timeBoard.some(Boolean));
  advance(s, s.time + 60000);
  assert.ok(s.hitBoard[0] > 0 && s.hitBoard.some((v, i) => i && v > 0));
  assert.ok(s.timeBoard[0] > 0);
  const best = s.timeBoard[0];
  s.chainTower = true;
  w.climb(s);
  advance(s, s.time + 30000);
  assert.equal(s.heightBoard[0], s.peak);
  assert.equal(s.timeBoard[0], best);
  assert.match(standings(restore(backup(s))), /第十二关/);
});
import { award, goals } from "../../src/merits.ts";
test("成就沿用旧档战果，拒绝未达成和重领", () => {
  const s = veteran(),
    g = s.gold;
  assert.equal(goals.length, 12);
  assert.ok(!award(w.fresh(), 0));
  assert.ok(award(s, 0));
  assert.equal(s.gold, g + 300);
  assert.ok(!award(restore(backup(s)), 0));
  s.medals[5] = 1;
  assert.throws(() => restore(backup(s)));
});
import { wearHonor } from "../../src/honors.ts";
test("称号有门槛、互斥加成、可卸下与存档", () => {
  const s = veteran(),
    b = w.stats(s);
  assert.ok(!wearHonor(s, 0));
  award(s, 0);
  wearHonor(s, 0);
  assert.equal(w.stats(restore(backup(s))).atk, b.atk + 3);
  award(s, 1);
  wearHonor(s, 1);
  assert.equal(w.stats(s).def, b.def + 2);
  assert.equal(w.stats(s).atk, b.atk);
  wearHonor(s, 1);
  assert.deepEqual(w.stats(s), b);
});
import { rotate, dayAt, selection, collectBounty } from "../../src/bounties.ts";
test("悬赏跨北京时间零点归零，暂停、回拨不可重复领，离线按日归属", () => {
  const s = veteran(),
    mid = Date.UTC(2026, 11, 21, 16);
  s.time = mid - 300000;
  rotate(s, s.time);
  advance(s, mid - 5000);
  assert.ok(collectBounty(s, 0));
  assert.ok(!collectBounty(restore(backup(s)), 0));
  const prev = s.calendar;
  advance(s, mid);
  assert.equal(s.calendar, prev + 1);
  assert.notDeepEqual(selection(prev), selection(s.calendar));
  assert.ok(!collectBounty(s, 0));
  rotate(s, mid - 1000);
  assert.equal(s.calendar, dayAt(mid));
  s.paused = true;
  advance(s, mid + 86400000);
  assert.deepEqual(s.bountyProgress, [0, 0, 0]);
});
import { raidTier } from "../../src/invasion.ts";
test("世界首领定时结算、断点续战、撤离及当日差额", () => {
  const s = veteran();
  s.tower = 10;
  assert.ok(w.raidGate(s));
  assert.ok(!w.breakthrough(s, true));
  for (let i = 0; i < 100; i++) w.tick(s);
  const copy = restore(backup(s));
  const gold = s.gold;
  for (let i = 0; i < 200; i++) w.tick(s);
  advance(copy, copy.time + 20000);
  s.time = copy.time;
  assert.deepEqual(s, copy);
  assert.equal(s.mode, 0);
  assert.ok(s.raidLast > 0);
  assert.equal(s.gold - gold, raidTier(s.raidLast) * 500);
  w.raidGate(s);
  w.tick(s);
  w.raidGate(s);
  const prior = s.raidBest;
  w.raidGate(s);
  advance(s, s.time + 30000);
  assert.equal(s.gold - gold, raidTier(Math.max(prior, s.raidLast)) * 500);
  restore(backup(s));
});
test("世界首领跨日开战可存档", () => {
  const s = veteran();
  w.raidGate(s);
  advance(s, s.time + 30000);
  assert.ok(s.raidPaid);
  s.time += 86400000;
  w.raidGate(s);
  assert.equal(s.raidBest, 0);
  restore(backup(s));
});
test("轮回保留五人队、历史进度与三种永久天赋", () => {
  assert.ok(!w.cycle(w.fresh(), 0));
  for (let i = 0; i < 3; i++) {
    const s = veteran();
    s.fieldArt = 1;
    s.skin = 3;
    const old = restore(backup(s));
    assert.ok(!w.cycle(s, 3));
    assert.ok(w.cycle(s, i));
    assert.ok(!w.cycle(s, i));
    assert.equal(s.level + s.xp + s.rank + s.stage + s.fieldArt, 0);
    for (const k of ["best", "bag", "team", "gold", "skin", "unlocked"])
      assert.deepEqual(s[k], old[k]);
    const stat = ["atk", "def", "hp"][i],
      value = w.stats(s)[stat];
    restore(backup(s));
    s.talents[i] = 0;
    assert.equal(value - w.stats(s)[stat], [5, 3, 30][i]);
    assert.throws(() => restore(backup(s)));
  }
});
test("世界首领五档边界及主动退出均不影响试炼塔", () => {
  [300, 1500, 5000, 15000, 30000].forEach((n, i) => {
    assert.equal(raidTier(n - 1), i);
    assert.equal(raidTier(n), i + 1);
  });
  const s = veteran(),
    gold = s.gold,
    floor = s.tower;
  assert.ok(w.raidGate(s));
  advance(s, s.time + 15000);
  assert.ok(s.raidTicks);
  assert.ok(w.raidGate(s));
  assert.equal(s.raidRecord, 0);
  assert.equal(s.gold, gold);
  assert.equal(s.tower, floor);
  restore(backup(s));
});
test("八小时离线连战跨日后能读档并领取新日悬赏", () => {
  const s = veteran();
  s.time = Date.UTC(2026, 11, 20, 15, 59);
  rotate(s, s.time);
  const prior = s.calendar;
  s.chainTower = true;
  assert.ok(w.climb(s));
  const res = advance(s, s.time + 9 * 3600000);
  assert.equal(res.seconds, 28800);
  assert.equal(s.calendar, prior + 1);
  assert.ok(s.peak >= 10);
  const copy = restore(backup(s));
  for (const j of [0, 1, 2]) assert.ok(collectBounty(copy, j));
  restore(backup(copy));
});
