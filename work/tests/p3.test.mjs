import test from "node:test";
import assert from "node:assert/strict";
import * as w from "../../src/world.ts";
import { advance, backup, restore } from "../../src/save.ts";
import { queue, heroInterval } from "../../src/heroSkills.ts";
test("独立攻速、手动排队与自动冷却，暂停不推进", () => {
  const s = w.fresh();
  s.skill[2] = 12;
  assert.equal(heroInterval(s), 10);
  queue(s, 0);
  s.paused = true;
  w.tick(s);
  assert.equal(s.elapsedTicks, 0);
  s.paused = false;
  for (let n = 0; n < 12; n++) w.tick(s);
  assert.equal(s.casts, 1);
  assert.equal(s.heroCD[0], 40);
  assert.ok(!queue(s, 0));
  s.autoCast = true;
  const b = restore(backup(s));
  advance(b, s.time + 60000);
  for (let n = 0; n < 600; n++) {
    w.tick(s);
    restore(backup(s));
  }
  s.time = b.time;
  assert.deepEqual(b, s);
  assert.ok(s.casts > 1);
});
import { elite, screen, enemySupport, ambush } from "../../src/rivals.ts";
test("精英药师、咒师、盾卫与突袭禁疗", () => {
  const s = w.fresh();
  s.stage = s.unlocked = 9;
  s.wave = 2;
  w.spawn(s);
  s.enemy = 100;
  assert.ok(elite(s));
  assert.equal(screen(s, 100), 75);
  enemySupport(s, 1000, true);
  assert.equal(s.enemy, 145);
  ambush(s, 10, 20);
  enemySupport(s, 1000, true);
  enemySupport(s, 1000, true);
  assert.equal(s.enemy, 145);
  assert.equal(s.swing, 4);
  ambush(s, 8, 999);
  assert.equal(s.flank[0], 0);
});
import { change } from "../../src/difficulty.ts";
test("五档难度门槛、重开与分级结算", () => {
  const s = w.fresh();
  assert.ok(!change(s, 1, w.travel));
  s.level = 8;
  let hp = 0,
    xp = 0;
  s.auto = false;
  for (let i = 0; i < 5; i++) {
    change(s, i, w.travel);
    assert.ok(s.enemy > hp);
    hp = s.enemy;
    s.wave = 3;
    w.spawn(s);
    s.enemy = 0;
    assert.equal(!!s.twin, i >= 3);
    if (s.twin) deal(s, s.twin);
    s.phase = 15;
    const e = w.tick(s);
    assert.equal(e.type, "win");
    assert.ok(e.amount > xp);
    xp = e.amount;
    assert.equal(s.best[i], 1);
    restore(backup(s));
  }
});
import {
  afterStrike,
  affixHit,
  rollMods,
  restrictHealing,
} from "../../src/affixes.ts";
test("词条随机可重放，复活与分裂仅一次，雷暴、狂怒、反伤和禁疗", () => {
  const s = w.fresh();
  s.rank = 4;
  s.level = 8;
  rollMods(s);
  assert.equal(s.mods.toString(2).split("1").length, 5);
  s.mods = 511;
  s.enemy = 0;
  afterStrike(s, 100, 100);
  assert.equal(s.enemy, 25);
  assert.equal(affixHit(s, 10, 100), 19);
  assert.equal(s.enemy, 31);
  s.enemy = 0;
  afterStrike(s, 100, 1);
  assert.equal(s.flank[0], 22);
  s.flank.fill(0);
  afterStrike(s, 100, 0);
  assert.ok(!s.flank.some(Boolean));
  affixHit(s, 10, 100);
  assert.ok(affixHit(s, 10, 100) > 14);
  restrictHealing(s, 80, s.wounds, s.totals);
  assert.equal(s.hp, 90);
});
import { relation, attune } from "../../src/elements.ts";
test("五行循环、无相及攻防方向", () => {
  for (let i = 1; i <= 5; i++) {
    assert.equal(relation(i, (i % 5) + 1), 1);
    assert.equal(relation((i % 5) + 1, i), -1);
    assert.equal(relation(0, i), 0);
  }
  const s = w.fresh();
  s.element = 1;
  assert.equal(attune(s, 100), 125);
  assert.equal(attune(s, 100, true), 80);
  s.element = 6;
  assert.throws(() => restore(backup(s)));
});
import { deal, twinBlow, twinLimit, bonusTiers } from "../../src/twins.ts";
test("双首领独立血量、集火、封招及越级结算", () => {
  const s = w.fresh();
  s.stage = s.unlocked = 11;
  s.rank = 3;
  s.level = 6;
  s.wave = 3;
  s.enemy = w.danger(s).hp;
  w.spawn(s);
  assert.ok(s.twin > 0);
  s.focusTwin = true;
  deal(s, 10);
  assert.equal(s.twin, twinLimit(s) - 10);
  assert.equal(s.enemy, w.danger(s).hp);
  assert.equal(twinBlow(s, 50, 0, true), 0);
  s.enemy = 0;
  s.phase = 15;
  w.tick(s);
  assert.equal(s.clears, 0);
  restore(backup(s));
  assert.ok(bonusTiers(s) > 0);
  s.twin = 0;
  s.phase = 15;
  w.tick(s);
  assert.equal(s.twinWins, 1);
  assert.ok(s.dust >= 19);
});
import { pairs, unite, protect } from "../../src/combos.ts";
import { expand } from "../../src/legends.ts";
test("五种合击、独立冷却、护盾与阵亡限制", () => {
  pairs.forEach(([a, b], k) => {
    const s = w.fresh();
    expand(s);
    s.team = [a, b];
    s.hp = 40;
    s.poison = 10;
    s.wounds[b - 1] = 9999;
    unite(s, a, 100);
    assert.equal(s.comboCount, 0);
    s.wounds[b - 1] = 0;
    const e = unite(s, a, 100);
    assert.equal(s.lastPair, k + 1);
    unite(s, b, 100);
    assert.equal(s.comboCount, 1);
    if (k === 0) assert.ok(s.sealNext);
    if (k === 1) assert.ok(s.hp > 40 && protect(s, 10) === 0);
    if (k === 2) assert.ok(e.area && e.damage);
    if (k === 3) assert.equal(s.flank[0], 0);
    if (k === 4) assert.equal(protect(s, 100), 65);
  });
});
import { amplify, deflect, formed } from "../../src/arrays.ts";
test("阵法按存活站位激活，换排与阵亡实时失效", () => {
  const s = w.fresh();
  s.team = [1, 2];
  s.array = 1;
  assert.equal(amplify(s, 0, 100), 125);
  s.array = 2;
  s.front[1] = 1;
  assert.equal(deflect(s, 1, 100), 80);
  s.wounds[0] = 9999;
  assert.ok(!formed(s));
  s.wounds[0] = 0;
  s.front[0] = 0;
  s.array = 3;
  assert.equal(amplify(s, 2, 100), 120);
});
import { drawTechnique, evolution } from "../../src/skillArt.ts";
test("三招随功法每三层演化，五档绘制量递增且冷却后消散", () => {
  const s = w.fresh();
  let calls = 0;
  const g = new Proxy(
    {},
    {
      get: () => () => {
        calls++;
        return g;
      },
    },
  );
  for (let i = 0; i < 3; i++) {
    s.lastCast = i + 1;
    let prev = 0;
    for (let n = 0; n <= 12; n += 3) {
      s.skill[i] = n;
      assert.equal(evolution(n), 1 + n / 3);
      calls = 0;
      drawTechnique(g, s, 300, 550, 0.5);
      assert.ok(calls > prev);
      prev = calls;
    }
  }
  s.elapsedTicks = 10;
  calls = 0;
  drawTechnique(g, s, 300, 550, 0);
  assert.equal(calls, 0);
});
import { readFileSync } from "node:fs";
const previous = readFileSync(
  new URL("party-save.json", import.meta.url),
  "utf8",
);
test("五档整队在线与离线、旧存档恢复、每步保存", () => {
  for (let rank = 0; rank < 5; rank++) {
    const s = restore(previous);
    Object.assign(s, {
      paused: false,
      autoCast: true,
      rank,
      element: 2,
      array: 2,
      focusTwin: true,
      modSeed: 8192 + rank,
    });
    w.travel(s, 11);
    const b = restore(backup(s));
    for (let n = 0; n < 500; n++) {
      w.tick(s);
      restore(backup(s));
    }
    advance(b, s.time + 50000);
    s.time = b.time;
    assert.deepEqual(s, b);
  }
});
test("六档攻速均独立于敌人反击，快速攻击不跳过重斩", () => {
  let last = 0;
  for (let k = 0; k < 6; k++) {
    const s = w.fresh();
    s.stage = s.unlocked = 11;
    s.wave = 3;
    s.skill[2] = Math.min(12, k * 4);
    s.craft[1] = Math.min(6, Math.max(0, k * 4 - 12));
    s.meridian = Math.max(0, k * 4 - 18);
    w.spawn(s);
    s.enemy = w.danger(s).hp;
    for (let n = 0; n < 260; n++) {
      s.hp = 100;
      w.tick(s);
    }
    assert.equal(s.round, 20);
    assert.ok(s.turn > last);
    last = s.turn;
  }
});
