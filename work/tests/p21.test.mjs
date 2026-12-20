import test from "node:test";
import assert from "node:assert/strict";
import * as w from "../../src/world.ts";
import { advance, restore, backup } from "../../src/save.ts";
import { reachHit, position } from "../../src/formation.ts";
test("阵距影响后排射程、站位与存档", () => {
  const s = w.fresh();
  const x = position(s, 3).x;
  s.spacing = 2;
  assert.equal(reachHit(s, 3, 100), 115);
  assert.equal(reachHit(s, 1, 100), 85);
  assert.equal(reachHit(s, 0, 100), 100);
  assert.ok(position(s, 3).x < x);
  assert.equal(restore(backup(s)).spacing, 2);
  delete s.spacing;
  assert.equal(restore(backup(s)).spacing, 0);
});
import { enemySupport, unitRole } from "../../src/rivals.ts";
function pack(stage = 4) {
  const s = w.fresh();
  s.soloChallenge = true;
  s.unlocked = s.stage = stage;
  s.wave = 2;
  s.enemy = w.danger(s).hp;
  w.spawn(s);
  return s;
}
test("唤灵师只补充编制内的空位，受封招时无法召唤", () => {
  const s = pack();
  assert.equal(unitRole(s, 1), "唤灵师");
  s.flank[0] = 0;
  s.rivalTurn = 2;
  enemySupport(s, 100, false, 50);
  assert.equal(s.flank[0], 0);
  s.rivalTurn = 5;
  enemySupport(s, 100, true, 50);
  assert.equal(s.flank[0], 23);
});
test("还魂仅一次，禁疗阻止复活，游刺联动二号位", () => {
  const s = pack(10);
  assert.equal(unitRole(s, 0), "还魂师");
  s.rivalTurn = 1;
  s.turn = 0;
  assert.ok(w.volley(s, 1) && w.volley(s, 3));
  s.flank[2] = 0;
  const t = structuredClone(s);
  t.blockHeal = 1;
  for (const a of [s, t]) enemySupport(a, 100, true, 100);
  assert.equal(s.flank[2], 35);
  assert.equal(t.flank[2], 0);
  s.flank[2] = 0;
  enemySupport(s, 100, true, 100);
  assert.equal(s.flank[2], 0);
  const b = pack(9);
  b.flank[2] = 2;
  enemySupport(b, 100, true, 100);
  assert.equal(b.flank[2], 10);
});
import { trait, coordinated } from "../../src/rivals.ts";
import { has, rollMods } from "../../src/affixes.ts";
test("精英词条互斥且复现", () => {
  const s = pack(3);
  s.rank = 4;
  const found = new Set();
  for (let i = 0; i < 150; i++) {
    const b = structuredClone(s);
    rollMods(s);
    rollMods(b);
    assert.equal(b.mods, s.mods);
    assert.ok(!(has(s, 1) && has(s, 5)));
    assert.ok(!(has(s, 6) && has(s, 4)));
    found.add(trait(s));
    if (trait(s) === "先袭") assert.ok(coordinated(s, 100) > 100);
  }
  assert.equal(found.size, 3);
});
import { transition, retaliation } from "../../src/chiefs.ts";
test("召兵、化影、击破后不再召回、残血狂暴", () => {
  const s = pack(8);
  s.wave = 3;
  s.enemy = 500;
  transition(s, false, 1000);
  assert.equal(s.phaseBoss, 1);
  s.flank.fill(0);
  s.enemy = 320;
  transition(s, false, 1000);
  assert.equal(s.phaseBoss, 2);
  assert.deepEqual(s.flank, [55, 55, 0, 0]);
  s.round = 1;
  assert.ok(retaliation(s, false, 1000, 100, 0) > 120);
  s.flank.fill(0);
  s.enemy = 110;
  transition(s, false, 1000);
  assert.equal(s.phaseBoss, 3);
  assert.ok(s.furious);
  assert.ok(!s.flank.some(Boolean));
});
import { field, resolveField } from "../../src/battlefield.ts";
test("前后排预警与四种场地结算，封雷、治疗、伤害保命", () => {
  const s = pack();
  for (let i = 0; i < 4; i++) {
    s.rivalTurn = i;
    s.hp = 60;
    const z = field(s);
    s.front[0] = 1 - z.row;
    resolveField(s, 100);
    assert.equal(s.hp, 60);
    s.front[0] = z.row;
    resolveField(s, 100);
    assert.equal(s.hp, [56, 57, 58, 66][z.kind]);
    if (!z.kind) {
      s.sealNext = true;
      resolveField(s, 100);
      assert.equal(s.hp, 56);
      s.sealNext = false;
    }
    if (z.kind === 2) {
      s.hp = 1;
      resolveField(s, 100);
      assert.equal(s.hp, 1);
    }
  }
});
import { issue, covered, marked } from "../../src/commands.ts";
test("集火不重复伤害主敌，保护冷却、撤退与即时打断", () => {
  const s = w.fresh();
  s.phase = 11;
  const hp = s.enemy;
  assert.ok(issue(s, "aim", 1));
  assert.equal(w.tick(s).type, "hit");
  assert.equal(s.enemy, hp);
  assert.ok(s.flank[0] < 9);
  assert.ok(issue(s, "cut", 0));
  assert.ok(!issue(s, "cut", 0));
  assert.ok(issue(s, "coverUnit", 0));
  assert.equal(covered(s, 0, 100), 55);
  s.phase = 15;
  assert.equal(w.tick(s).amount, 0);
  restore(backup(s));
  s.orderCD = 0;
  s.team[0] = 1;
  assert.ok(issue(s, "fallBack", 0));
  assert.equal(s.front[0], 0);
  w.spawn(s);
  assert.equal(marked(s), -1);
});
import { focus } from "../../src/formation.ts";
test("切后被嘲讽或保护拦截，嘲讽者离队时重新索敌，硬打断无余波", () => {
  const s = w.fresh();
  s.team = [1, 2];
  s.front[1] = 1;
  assert.equal(focus(s, 2, 100), 2);
  assert.ok(issue(s, "taunt", 1));
  assert.equal(focus(s, 2, 100), 1);
  assert.equal(s.threat[1], 1000);
  s.team[0] = 0;
  assert.equal(focus(s, 2, 100), 2);
  s.orderCD = 0;
  issue(s, "coverUnit", 2);
  assert.equal(focus(s, 2, 100), 0);
  s.phaseBoss = 1;
  issue(s, "cut", 0);
  assert.equal(retaliation(s, true, 100, 10, 0), 0);
});
import { sortie, knockback } from "../../src/motion.ts";
test("绕后与击退有确定命中点并回位，命中事件携带侧翼编号", () => {
  assert.equal(sortie(13, 600, 120).x, 600);
  assert.equal(sortie(16, 600, 120).x, 120);
  assert.ok(sortie(14.5, 600, 120).lift > 50);
  assert.equal(sortie(19, 600, 120).x, 600);
  assert.ok(knockback(1) > 0);
  assert.equal(knockback(3), 0);
  const s = w.fresh();
  issue(s, "aim", 2);
  s.phase = 11;
  assert.equal(w.tick(s).side, 1);
});
import { marshal } from "../../src/marshal.ts";
import { deploy, saveDeck } from "../../src/decks.ts";
test("战术阈值、支援优先、重招打断、阵容记忆与旧预设", () => {
  const s = pack();
  s.directives.fill(1);
  s.phase = 14;
  s.hp = 39;
  marshal(s, { hp: 100, def: 0 }, 2);
  assert.equal(marked(s), 0);
  assert.ok(s.coverTicks);
  s.wave = 3;
  s.round = 3;
  marshal(s, { hp: 100, def: 0 }, 7);
  assert.ok(s.hardCut);
  const a = w.fresh();
  a.spacing = 2;
  a.directives.fill(1);
  a.safety = 7;
  saveDeck(a, 0);
  a.spacing = 0;
  a.directives.fill(0);
  assert.ok(deploy(a, 0));
  assert.equal(a.spacing, 2);
  assert.equal(a.safety, 7);
  assert.ok(a.directives.every(Boolean));
  const old = JSON.parse(a.dayBuild);
  for (const k of ["directives", "spacing", "safety"]) delete old[k];
  a.dayBuild = JSON.stringify(old);
  assert.ok(deploy(a, 0));
  assert.equal(a.spacing, 0);
});
import { screen } from "../../src/rivals.ts";
test("火修削弱盾卫，手动主攻覆盖自动集火，协同爆发不与雷暴叠加", () => {
  const s = pack(9);
  s.path = 6;
  assert.equal(screen(s, 100), 90);
  issue(s, "aim", 3);
  assert.equal(screen(s, 100), 100);
  issue(s, "aim", 0);
  s.phase = 14;
  s.directives[1] = 1;
  marshal(s, { hp: 100, def: 10 }, 1);
  assert.equal(marked(s), -1);
  s.rank = 4;
  s.rivalTurn = 1;
  s.mods = 0;
  assert.equal(coordinated(s, 100), 112);
  s.path = 2;
  assert.equal(coordinated(s, 100), 100);
  s.path = 0;
  s.mods = 16;
  assert.equal(coordinated(s, 100), 100);
});
import { readFileSync } from "node:fs";
import { change } from "../../src/difficulty.ts";
test("五档自动战术和离线结算完全一致，途中保存与暂停", () => {
  const old = readFileSync(
    new URL("./party-save.json", import.meta.url),
    "utf8",
  );
  for (let rank = 0; rank <= 4; rank++) {
    const s = restore(old);
    s.paused = false;
    s.directives.fill(1);
    if (rank) assert.ok(change(s, rank, w.travel));
    const b = restore(backup(s));
    for (let i = 0; i < 900; i++) {
      w.tick(s);
      if (i % 37 === 0) assert.deepEqual(restore(backup(s)), s);
    }
    advance(b, b.time + 90000);
    s.time = b.time;
    assert.deepEqual(b, s);
    b.paused = true;
    const cd = b.cutCD;
    advance(b, b.time + 4000);
    assert.equal(b.cutCD, cd);
  }
});
test("损坏的指令、阈值、站位或残缺数据不可导入", () => {
  for (const entry of [
    { hardCut: true },
    { tauntId: 13 },
    { cutCD: 76 },
    { safety: 8 },
    { spacing: 3 },
    { directives: [1, 1, 2, 1, 1] },
    { markSide: 5 },
    { orderCD: 46 },
  ]) {
    assert.throws(() => restore(backup({ ...w.fresh(), ...entry })));
  }
  const s = w.fresh();
  delete s.tauntId;
  assert.throws(() => restore(backup(s)));
});

test("普通主线独行可自行开启进阶战，组队与高难自动启用", () => {
  const s = pack();
  s.soloChallenge = false;
  assert.equal(field(s), undefined);
  assert.equal(trait(s), "");
  s.soloChallenge = true;
  assert.ok(field(restore(backup(s))));
  s.soloChallenge = false;
  s.team[0] = 1;
  assert.ok(field(s));
  s.team[0] = 0;
  s.rank = 1;
  assert.ok(field(s));
});
test("120 组新档按浏览器主线强化节奏通过十二关和七次渡劫", () => {
  for (let i = 1; i <= 120; i++) {
    const s = w.fresh();
    s.seed = i;
    s.auto = false;
    const skip = (n) => advance(s, s.time + n * 1000);
    function grow() {
      for (let j = 0; j < 3; j++) w.equip(s, j, s.found[j]);
      w.breakthrough(s);
      for (const t of ["forge", "skill"])
        for (let j = 0; j < 3; j++) w.improve(s, t, j);
    }
    skip(50);
    grow();
    skip(50);
    s.auto = true;
    for (let j = 0; !s.clears && j < 45; j++) {
      grow();
      skip(35 + 0.1 * (i % 10));
    }
    assert.ok(s.clears > 0);
    const first = s.clears;
    skip(30);
    for (let k = 0; k < 6; k++) {
      grow();
      skip(90);
    }
    assert.equal(s.level, 8, "种子 " + i);
    assert.equal(s.victories, 7);
    assert.ok(s.clears > first);
  }
});
