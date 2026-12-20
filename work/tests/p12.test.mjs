import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as w from "../../src/world.ts";
import { advance, restore, backup } from "../../src/save.ts";
import { manage, drop, loadout, score } from "../../src/loot.ts";
import { imbue, darkStrike, endure, siphon } from "../../src/umbral.ts";
const veteran = () =>
  restore(readFileSync("work/tests/party-save.json", "utf8"));
test("暗金消耗和实际佩戴，免死、追击、拒绝重复", () => {
  const s = veteran();
  for (let j = 0; j < 5; j++) drop(s, true, 7);
  assert.equal(s.blackOre, 5);
  const g = s.bag.find((g) => !g.dark);
  assert.ok(imbue(s, g, 6));
  assert.ok(!imbue(s, g, 1));
  manage(s, "don", g.id);
  assert.ok(loadout(s).dark.includes(6));
  assert.equal(endure(s, s.hp), s.hp - 1);
  assert.equal(s.flameTicks, 30);
  s.turn = 3;
  assert.equal(darkStrike(s, [1], 100, 100), 262);
  restore(backup(s));
});
import { socket, word, unseat } from "../../src/sockets.ts";
test("三孔顺序和拆石、装备加成、坏档保护", () => {
  const s = veteran(),
    g = s.bag[1];
  manage(s, "don", g.id);
  const before = loadout(s).atk;
  assert.ok(!socket(s, g, 4));
  for (let n = 4; n <= 6; n++) {
    assert.ok(socket(s, g, 0));
    assert.ok(socket(s, g, n));
  }
  assert.equal(word(g).title, "焚天");
  assert.equal(loadout(restore(backup(s))).atk, before + 12);
  assert.ok(!socket(s, g, 0));
  assert.ok(unseat(s, g, 1));
  assert.equal(loadout(s).atk, before);
  assert.ok(!unseat(s, g, 1));
  g.sockets[1] = 9;
  assert.throws(() => restore(backup(s)));
});
import { temper, power } from "../../src/temper.ts";
test("精炼升星门槛、上限、原子扣款、转交", () => {
  const s = veteran(),
    g = s.bag[1];
  assert.ok(!temper(s, g, true));
  for (let n = 1; n <= 6; n++) {
    assert.ok(temper(s, g, false));
    if (n % 2 === 0) assert.ok(temper(s, g, true));
  }
  const funds = s.gold;
  assert.ok(!temper(s, g, false));
  assert.ok(!temper(s, g, true));
  assert.equal(s.gold, funds);
  manage(s, "don", g.id, 1);
  assert.equal(power(restore(backup(s)).bag[1]), 12);
  g.temper = [1, 3];
  assert.throws(() => restore(backup(s)));
});
import { merge, awaken, spiritValue } from "../../src/potential.ts";
test("词条合成预留原词条且潜能觉醒后翻倍", () => {
  const s = veteran(),
    g = s.bag.find((g) => g.grade >= 2);
  const before = g.mods.slice();
  assert.ok(merge(s, g, 0));
  assert.deepEqual(g.mods, before);
  assert.ok(!merge(s, g, 0));
  assert.ok(!awaken(s, g));
  for (const star of [false, false, true]) assert.ok(temper(s, g, star));
  const n = spiritValue(g);
  assert.ok(awaken(s, g));
  assert.ok(!awaken(s, g));
  manage(s, "reroll", g.id);
  assert.equal(
    spiritValue(restore(backup(s)).bag.find((v) => v.id === g.id)),
    n * 2,
  );
});
import { regaliaOf } from "../../src/gearArt.ts";
test("装备外观跟随穿戴者及耐久状态", () => {
  const s = veteran(),
    g = s.bag[1];
  g.dark = 1;
  g.sockets = [4, 5, 6];
  manage(s, "don", g.id);
  assert.ok(regaliaOf(s, 0).rune);
  manage(s, "don", g.id, 1);
  assert.equal(regaliaOf(s, 0).rune, 0);
  assert.equal(regaliaOf(s, 1).dark, 1);
  s.mode = 1;
  g.durability = 0;
  assert.equal(regaliaOf(s, 1).dark, 0);
});
import { comparePage, alternative } from "../../src/compare.ts";
test("试穿和实穿属性一致，模拟不改变资源与阵容", () => {
  const s = veteran(),
    g = s.bag[1];
  const before = backup(s);
  assert.match(comparePage(s, "compareTest" + g.id, 0), /5 桩/);
  const t = alternative(s, g, 0);
  assert.equal(backup(s), before);
  manage(s, "don", g.id);
  assert.deepEqual(w.stats(s), w.stats(t));
});
import { pickupDecision, matches, pickupPage } from "../../src/pickup.ts";
test("规则交集、流派优先、已有装备不变", () => {
  const s = veteran(),
    old = backup(s);
  const g = { ...s.bag[0], slot: 0, mods: [4], family: 2, locked: false };
  s.seekStat = 1;
  s.seekValue = 4;
  s.seekSlot = 1;
  s.restrictDrops = true;
  s.salvage = 6;
  assert.ok(matches(s, g));
  assert.equal(pickupDecision(s, g), "lock");
  g.slot = 1;
  assert.equal(pickupDecision(s, g), "salvage");
  s.keepPath = 1;
  assert.equal(pickupDecision(s, g), "lock");
  pickupPage(s, "pickStat");
  assert.ok(!s.restrictDrops);
  pickupPage(s, "pickReset");
  assert.equal(old, backup(s));
  restore(backup(s));
});
import { farmPage } from "../../src/farm.ts";
test("刷宝统计记录实际战斗增量，暂停和手动操作不计入", () => {
  const s = veteran();
  w.tick(s);
  assert.equal(s.farmTicks, 0);
  s.paused = false;
  const { gold, xp, serial } = s;
  for (let i = 0; i < 1800; i++) w.tick(s);
  assert.equal(s.farmTicks, 1800);
  assert.equal(s.farmGold, s.gold - gold);
  assert.equal(s.farmXp, s.xp - xp);
  assert.equal(s.bagged + s.smelted, s.serial - serial);
  assert.ok(s.bossKills.some(Boolean));
  assert.deepEqual(restore(backup(s)).bossKills, s.bossKills);
  farmPage(s, "farmReset");
  assert.equal(s.farmTicks, 0);
  drop(s, true, 7);
  assert.equal(s.bossKills[7], 1);
  s.bossKept[7] = 2;
  assert.throws(() => restore(backup(s)));
});
