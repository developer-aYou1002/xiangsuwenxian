import test from "node:test";
import assert from "node:assert/strict";
import * as w from "../../src/world.ts";
import { restore, backup, advance } from "../../src/save.ts";
test("同屏分组反击，后排独立血量，清空整队才结算", () => {
  const s = w.fresh();
  s.enemy = 1;
  for (let n = 0; n < 16; n++) w.tick(s);
  assert.equal(s.enemy, 0);
  assert.deepEqual(s.flank, [6, 6, 0, 0]);
  assert.ok(s.hp < 100);
  assert.equal(s.kills, 0);
  const a = restore(backup(s));
  advance(a, a.time + 60000);
  for (let n = 0; n < 600; n++) w.tick(s);
  s.time = a.time;
  assert.deepEqual(a, s);
  s.unlocked = 11;
  w.travel(s, 11);
  assert.equal(s.flank.filter(Boolean).length, 4);
  w.challenge(s, 2);
  assert.ok(!s.flank.some(Boolean));
});
import { drop, manage, capacity, loadout } from "../../src/loot.ts";
test("首领随机掉落可重放，保护穿戴与锁定，满包不丢失已加工装备", () => {
  const s = w.fresh();
  s.seed = 71;
  const a = restore(backup(s));
  for (let i = 0; i < capacity; i++)
    for (const target of [a, s]) drop(target, true, 3);
  assert.deepEqual(a, s);
  assert.equal(s.bag.length, capacity);
  const g = s.bag.find((x) => x.grade < 6);
  assert.ok(manage(s, "don", g.id));
  assert.ok(!manage(s, "scrap", g.id));
  for (let i = 0; i < 100; i++) drop(s, true, 7);
  assert.ok(s.bag.includes(g));
  assert.ok(s.dust >= 16);
  const old = loadout(s);
  for (const k of ["recast", "gem", "reroll"]) assert.ok(manage(s, k, g.id));
  assert.notDeepEqual(loadout(s), old);
  manage(s, "don", g.id);
  assert.ok(!manage(s, "scrap", g.id));
  assert.deepEqual(restore(backup(s)), s);
  manage(s, "lock", g.id);
  assert.ok(manage(s, "scrap", g.id));
  assert.throws(() => restore(backup({ ...s, bag: [{ id: 1 }] })));
});
import { switchPath, resonance } from "../../src/paths.ts";
test("八流派可切换，战斗状态可恢复，冰修冻结、体修反震与契合", () => {
  for (let i = 1; i <= 8; i++) {
    const s = w.fresh();
    assert.ok(switchPath(s, i));
    s.wave = 3;
    w.spawn(s);
    s.enemy = w.danger(s).hp;
    for (let k = 0; k < 42; k++) w.tick(s);
    assert.deepEqual(restore(backup(s)), s);
    if (i === 7) assert.equal(s.hp, 66);
    if (i === 2) assert.ok(s.rebound > 0);
    assert.ok(switchPath(s, 0));
    assert.equal(s.rebound, 0);
    assert.equal(s.charges, 0);
  }
  const s = w.fresh();
  s.team = [3, 0];
  s.root = 3;
  s.school = [6, 0];
  s.manual[5] = 1;
  assert.equal(resonance(s, 1), 3);
});
import { transition, absorb, retaliation } from "../../src/chiefs.ts";
test("灵鹿召唤、禁疗、灵盾、火破盾和低血连击", () => {
  const s = w.fresh();
  s.wave = 3;
  w.spawn(s);
  s.enemy = 78;
  transition(s, true, 120);
  assert.equal(s.flank.filter(Boolean).length, 3);
  retaliation(s, true, 120, 17, 0);
  assert.ok(s.enemy > 78);
  s.path = 5;
  const before = s.enemy;
  retaliation(s, true, 120, 17, 0);
  assert.equal(s.enemy, before);
  s.enemy = 45;
  transition(s, true, 120);
  assert.equal(s.ward, 11);
  const a = restore(backup(s));
  a.path = 6;
  assert.ok(absorb(a, 12, 0) > absorb(s, 12, 0));
  s.enemy = 15;
  transition(s, true, 120);
  assert.ok(retaliation(s, true, 120, 17, 0) > 17);
});
test("玄将蓄力、重斩、冰封打断与二阶段狂暴", () => {
  const s = w.fresh();
  s.round = 2;
  assert.equal(retaliation(s, false, 120, 20, 0), 0);
  s.round++;
  assert.ok(retaliation(s, false, 120, 20, 0) > 30);
  s.path = 7;
  s.charges = 3;
  assert.equal(retaliation(s, false, 120, 20, 0), 0);
  assert.ok(s.interrupted);
  s.enemy = 50;
  transition(s, false, 120);
  assert.equal(s.flank.filter(Boolean).length, 2);
  s.flank.fill(0);
  s.charges++;
  retaliation(s, false, 120, 20, 0);
  assert.ok(s.furious);
});
test("囤修为无法绕过历练，旧角色境界保持", () => {
  const s = w.fresh();
  s.level = 4;
  s.xp = 12500;
  assert.ok(!w.breakthrough(s));
  assert.equal(s.xp, 12500);
  s.unlocked = 4;
  assert.ok(w.breakthrough(s));
  assert.equal(restore(backup(s)).level, 5);
});
test("首领战每步可恢复，流派、随机装备与离线一致", () => {
  for (const stage of [0, 11]) {
    const s = w.fresh();
    s.unlocked = 11;
    s.level = 8;
    w.travel(s, stage);
    s.wave = 3;
    w.spawn(s);
    s.enemy = w.danger(s).hp;
    s.seed = 37;
    for (let i = 0; i < 12; i++) drop(s, true, w.monster(s));
    for (const g of s.bag) manage(s, "don", g.id);
    switchPath(s, 7);
    const a = restore(backup(s));
    for (let i = 0; i < 450; i++) {
      w.tick(s);
      assert.deepEqual(restore(backup(s)), s);
    }
    advance(a, a.time + 45000);
    s.time = a.time;
    assert.deepEqual(s, a);
  }
});
test("旧档有在途敌人时只结算原目标，并从下一波开始群战", () => {
  const old = w.fresh();
  for (const k of [
    "groupSize",
    "flank",
    "wins",
    "seed",
    "serial",
    "bag",
    "outfit",
    "salvage",
    "dust",
    "charges",
    "path",
    "rebound",
    "round",
    "casting",
    "ward",
    "phaseBoss",
    "interrupted",
    "furious",
    "lostTo",
    "leftPct",
    "finalHit",
    "lossRound",
  ])
    delete old[k];
  old.phase = 12;
  old.enemy = 0;
  old.kills = 17;
  const s = restore(backup(old));
  for (let i = 0; i < 4; i++) w.tick(s);
  assert.equal(s.kills, 18);
  assert.equal(s.wins, 18);
  assert.equal(s.groupSize, 3);
  assert.deepEqual(restore(backup(s)), s);
});
