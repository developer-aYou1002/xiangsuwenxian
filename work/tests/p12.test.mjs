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
import { prepare } from "../../src/tactics.ts";
test("饮血武器禁用自动耗药并按主角伤害回血", () => {
  const s = veteran();
  const g = s.bag[0];
  s.blackOre = 5;
  assert.ok(imbue(s, g, 4));
  manage(s, "don", g.id);
  s.hp = 1;
  s.drinkAt = 5;
  s.drinkCD = 0;
  s.medicine = 2;
  prepare(s, () => 100);
  assert.equal(s.hp, 1);
  assert.equal(s.medicine, 2);
  assert.equal(siphon(2, 99, 100), 31);
  s.phase = 11;
  s.lastSwing = 0;
  s.enemy = 100000;
  s.queued = 2;
  const e = w.trainingStep(s);
  assert.equal(e.type, "hit");
  assert.equal(s.hp, Math.min(w.stats(s).hp, 1 + Math.floor(e.amount * 0.3)));
});
import { activate } from "../../src/heroSkills.ts";
test("饮血魔刀跳过自动治疗并保留魔修献祭成本", () => {
  const s = veteran(),
    g = s.bag[0];
  s.blackOre = 5;
  imbue(s, g, 4);
  manage(s, "don", g.id);
  s.hp = 1;
  s.queued = 0;
  s.autoCast = true;
  s.wave = 0;
  s.heroCD.fill(0);
  assert.equal(activate(s, 100, 10), 10);
  s.customCast = true;
  s.heroCD.fill(0);
  s.enabled.fill(1);
  s.conditions.fill(0);
  s.actions[0] = 1;
  s.actions[1] = 0;
  assert.equal(activate(s, 100, 10), 10);
  s.path = 3;
  s.nodes.fill(0);
  s.phase = 11;
  s.lastSwing = 0;
  s.enemy = 100000;
  const hp = (s.hp = w.stats(s).hp),
    old = s.totals[s.front.length];
  const e = w.trainingStep(s);
  assert.equal(e.type, "hit");
  assert.equal(
    s.totals[s.front.length] - old,
    s.hp - hp + Math.floor(hp * 0.04),
  );
});
test("困难首领在满包也记暗金与玄晶，自动替换不能损毁加工件", () => {
  const s = veteran();
  s.rank = 1;
  for (const g of s.bag) {
    g.locked = false;
    g.sockets = [1];
  }
  const items = structuredClone(s.bag);
  for (let n = 0; n < 1000; n++) drop(s, true, 7);
  assert.deepEqual(s.bag, items);
  assert.equal(s.blackOre, 1000);
  assert.ok(s.bossDark[7] > 0);
  assert.equal(s.smelted, 1000);
});
import { frozenCrit } from "../../src/umbral.ts";
test("逆鳞按关重置，寒霜只响应有效冻结，九幽与时光按层数和攻击次数触发", () => {
  const s = veteran(),
    g = s.bag[0];
  s.blackOre = 5;
  imbue(s, g, 2);
  manage(s, "don", g.id);
  assert.equal(endure(s, s.hp), s.hp - 1);
  assert.equal(endure(s, s.hp), s.hp);
  w.travel(s, s.stage);
  assert.equal(endure(s, s.hp), s.hp - 1);
  g.dark = 5;
  s.path = 0;
  s.reacted = 2;
  s.reactAt = s.elapsedTicks;
  assert.ok(frozenCrit(s));
  s.elapsedTicks += 30;
  assert.ok(!frozenCrit(s));
  s.ghosts = 3;
  s.turn = 7;
  s.heroCD.fill(3);
  assert.equal(darkStrike(s, [7, 8], 100, 100), 136);
  assert.equal(s.heroCD[0], 3);
  s.turn++;
  darkStrike(s, [8], 100, 100);
  assert.ok(s.heroCD.every((n) => !n));
  const rolls = Array.from({ length: 200 }, (_, i) => {
    s.turn = i + 1;
    return darkStrike(s, [9], 0, 100);
  });
  assert.ok(Math.min(...rolls) >= 55 && Math.max(...rolls) <= 165);
  assert.ok(new Set(rolls).size > 10);
});
test("雷神戒为所有侧翼增加衰减伤害，副本中破损后不触发", () => {
  const s = veteran(),
    g = s.bag[0];
  s.blackOre = 5;
  imbue(s, g, 3);
  manage(s, "don", g.id);
  s.phase = 11;
  s.lastSwing = 0;
  s.enemy = 100000;
  s.flank = [100000, 100000, 100000];
  s.mode = 1;
  g.durability = 100;
  const t = structuredClone(s);
  delete t.bag[0].dark;
  const atk = w.stats(s).atk;
  w.trainingStep(t);
  w.trainingStep(s);
  for (let i = 0; i < 3; i++)
    assert.equal(t.flank[i] - s.flank[i], Math.ceil(atk * 0.7 ** i));
  g.durability = 0;
  assert.ok(!loadout(s).dark.includes(3));
});
test("战报分开记录地方首领、塔灵、夜猎与普通首领，拒绝伪造累计值", () => {
  const s = veteran();
  s.region = 10;
  drop(s, true, 7);
  s.region = 0;
  s.climbing = true;
  s.peak = 19;
  drop(s, true, 7);
  s.climbing = false;
  s.nightRun = 1;
  drop(s, true, 7);
  s.nightRun = 0;
  drop(s, true, 7);
  assert.deepEqual(
    s.bossKills.flatMap((n, i) => (n ? [i] : [])),
    [7, 17, 19, 28],
  );
  s.smelted++;
  assert.throws(() => restore(backup(s)));
});
