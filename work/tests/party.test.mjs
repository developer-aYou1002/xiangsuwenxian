import test from "node:test";
import assert from "node:assert/strict";
import * as w from "../../src/world.ts";
import { party } from "../../src/journey.ts";
import { allyStats, advanceAlly, earn, growth } from "../../src/followers.ts";
import { restore, backup, advance } from "../../src/save.ts";
function recruit() {
  const s = w.fresh();
  s.gold = 500;
  s.unlocked = 3;
  for (let i = 0; i < 4; i++) assert.ok(party(s, "invite", i));
  party(s, "swap", 0);
  return s;
}
test("道友独立成长、境界封顶、溢出经验、旧档迁移", () => {
  const s = recruit();
  const old = structuredClone(s);
  for (const k in growth()) delete old[k];
  assert.deepEqual(restore(backup(old)), s);
  const start = allyStats(s, 0);
  earn(s, 1000);
  assert.deepEqual(s.allyLevel, [4, 0, 0, 0]);
  const before = s.allyXP[0];
  s.gold = 59;
  assert.ok(!advanceAlly(s, 0));
  s.gold++;
  assert.ok(advanceAlly(s, 0));
  assert.equal(s.gold, 0);
  assert.equal(s.allyRealm[0], 1);
  assert.ok(allyStats(s, 0).atk > start.atk && s.allyXP[0] < before);
  assert.deepEqual(restore(backup(s)), s);
  assert.throws(() => restore(backup({ ...s, allyRealm: [8, 0, 0, 0] })));
});
import { drop, manage, wearer, equipped, capacity } from "../../src/loot.ts";
test("共享装备唯一归属、转交、套装、满包保护和旧版三槽存档", () => {
  const s = recruit();
  s.seed = 3;
  const legacy = structuredClone(s);
  legacy.outfit = [0, 0, 0];
  delete legacy.racks;
  assert.deepEqual(restore(backup(legacy)), s);
  for (let i = 0; i < capacity; i++) drop(s, true, 3);
  const g = s.bag.find((g) => g.slot === 0);
  assert.ok(g);
  manage(s, "don", g.id);
  const before = allyStats(s, 0);
  manage(s, "don", g.id, 1);
  assert.equal(wearer(s, g.id), 1);
  assert.equal(s.outfit[0], 0);
  assert.ok(allyStats(s, 0).atk > before.atk);
  assert.ok(!manage(s, "scrap", g.id));
  for (let i = 0; i < 100; i++) drop(s, true, 7);
  assert.ok(s.bag.includes(g));
  manage(s, "recommend", 0, 2);
  assert.ok(equipped(s, 2).some(Boolean));
  assert.equal(wearer(s, g.id), 1);
  assert.deepEqual(restore(backup(s)), s);
  s.outfit[0] = g.id;
  assert.throws(() => restore(backup(s)));
  s.outfit[0] = 0;
  manage(s, "strip", 0, 1);
  assert.equal(wearer(s, g.id), -1);
});
import { injure } from "../../src/squad.ts";
import { health, alive } from "../../src/followers.ts";
test("独立冷却、治疗优先级、阵亡停手、跨关复活与离线一致", () => {
  const s = recruit();
  party(s, "swap", 1);
  injure(s, 1, 85);
  const before = health(s, 0);
  for (let n = 0; n < 7; n++) w.tick(s);
  assert.deepEqual(s.attacks, [1, 1, 0, 0]);
  assert.equal(s.turn, 0);
  assert.ok(health(s, 0) > before);
  assert.equal(s.healed, 1);
  assert.notEqual(s.cooldown[0], s.cooldown[1]);
  injure(s, 1, 999);
  assert.ok(!alive(s, 1));
  for (let n = 0; n < 30; n++) w.tick(s);
  assert.equal(s.attacks[0], 1);
  assert.equal(health(s, 0), 0);
  w.travel(s, 0);
  assert.ok(alive(s, 1));
  const a = restore(backup(s));
  for (let n = 0; n < 1200; n++) {
    w.tick(s);
    assert.deepEqual(restore(backup(s)), s);
  }
  advance(a, a.time + 120000);
  s.time = a.time;
  assert.deepEqual(s, a);
});
import {
  focus,
  moveRow,
  provoke,
  validFormation,
} from "../../src/formation.ts";
test("扩编、换排、仇恨、切后排、追残血、倒地后重选目标", () => {
  const s = recruit();
  party(s, "swap", 1);
  assert.ok(!party(s, "swap", 2));
  s.level = 4;
  assert.ok(party(s, "swap", 2));
  assert.ok(!party(s, "swap", 3));
  s.level = 5;
  assert.ok(party(s, "swap", 3));
  assert.equal(s.team.length, 4);
  assert.ok(validFormation(s));
  assert.equal(focus(s, 1, 100), 1);
  provoke(s, 0, 300);
  assert.equal(focus(s, 1, 100), 0);
  provoke(s, 3, 400);
  assert.equal(focus(s, 6, 100), 3);
  injure(s, 2, 65);
  assert.equal(focus(s, 5, 100), 2);
  injure(s, 3, 900);
  assert.notEqual(focus(s, 6, 100), 3);
  for (const id of [0, 2, 1, 4, 3, 0]) {
    assert.ok(moveRow(s, id));
    assert.ok(validFormation(s));
  }
  assert.deepEqual(restore(backup(s)), s);
  assert.throws(() => restore(backup({ ...s, team: [1, 2, 3, 1] })));
  assert.throws(() => restore(backup({ ...s, front: [1, 1, 1, 1, 1] })));
});
test("前排实际承伤，队伍战斗离线与在线等价", () => {
  const s = recruit();
  s.level = 5;
  for (let i = 1; i < 4; i++) party(s, "swap", i);
  w.travel(s, 3);
  s.wave = 3;
  w.spawn(s);
  s.enemy = w.danger(s).hp;
  s.hp = w.stats(s).hp;
  const a = restore(backup(s));
  for (let i = 0; i < 16; i++) w.tick(s);
  assert.ok(s.wounds[0] > 0);
  assert.equal(s.hp, w.stats(s).hp);
  for (let i = 16; i < 1800; i++) w.tick(s);
  advance(a, a.time + 180000);
  s.time = a.time;
  assert.deepEqual(a, s);
});
