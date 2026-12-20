import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { restore, backup, advance } from "../../src/save.ts";
import { enterGate, travel, fresh, tick, stats } from "../../src/world.ts";
const veteran = () =>
  restore(readFileSync("work/tests/party-save.json", "utf8"));
function clear(s, j) {
  assert.ok(enterGate(s, j));
  s.paused = false;
  for (let i = 0; i < 1200 && s.portal; i++) tick(s);
  assert.ok(s.passages[j], "未通关 " + j);
  restore(backup(s));
}
test("灵界关卡准入、撤退、首通与重刷不污染主线和秘境", () => {
  assert.ok(!enterGate(fresh(), 0));
  const s = veteran(),
    { ruins, clears } = s;
  assert.ok(!enterGate(s, 1));
  assert.ok(enterGate(s, 0));
  assert.equal(restore(backup(s)).portal, 1);
  travel(s, s.stage);
  assert.equal(s.essence, 0);
  for (let j = 0; j < 3; j++) clear(s, j);
  assert.equal(s.essence, 54);
  clear(s, 0);
  assert.equal(s.essence, 58);
  assert.equal(s.clears, clears);
  assert.equal(s.ruins, ruins);
  s.repeatGate = true;
  enterGate(s, 0);
  advance(s, s.time + 60000);
  assert.ok(s.passages[0] > 2);
  assert.equal(restore(backup(s)).portal, 1);
});
import { backlash, gates } from "../../src/beyond.ts";
test("四界路线与界主反击、打断和禁疗", () => {
  const s = veteran();
  assert.equal(gates.length, 12);
  for (let j = 0; j < 9; j++) clear(s, j);
  assert.ok(!enterGate(s, 11));
  assert.ok(enterGate(s, 9));
  s.wave = 3;
  s.round = 3;
  s.enemy = 50;
  s.path = 0;
  s.poison = 0;
  s.interrupted = false;
  assert.equal(backlash(s, 10, 100), 14);
  assert.equal(s.enemy, 53);
  s.poison = 1;
  backlash(s, 10, 100);
  assert.equal(s.enemy, 53);
  s.portal = 1;
  backlash(s, 10, 100);
  assert.equal(s.ward, 4);
  s.portal = 4;
  s.inner = 35;
  backlash(s, 10, 100);
  assert.equal(s.inner, 15);
  s.interrupted = true;
  backlash(s, 10, 100);
  assert.equal(s.inner, 15);
});
import { study, lawsPage } from "../../src/laws.ts";
test("法则按关卡解锁、资源与主修校验", () => {
  const s = veteran();
  assert.ok(!study(s, 0));
  for (let j = 0; j < 4; j++) clear(s, j);
  const before = stats(s);
  assert.ok(study(s, 0));
  assert.equal(stats(s).atk, before.atk + 6);
  assert.ok(study(s, 1));
  lawsPage(s, "crossLawUse", 1);
  assert.equal(stats(s).atk, before.atk);
  assert.equal(stats(s).def, before.def + 5);
  restore(backup(s));
  s.lawFocus = 3;
  assert.throws(() => restore(backup(s)));
});
import { confer } from "../../src/mandate.ts";
test("仙位受封校验与满血上限一致", () => {
  const s = veteran();
  for (let j = 0; j < 3; j++) clear(s, j);
  assert.ok(!confer(s));
  study(s, 0);
  const a = stats(s);
  assert.ok(confer(s));
  assert.ok(!confer(s));
  assert.equal(stats(s).hp, a.hp + 50);
  assert.equal(stats(s).def, a.def + 3);
  assert.equal(restore(backup(s)).office, 1);
});
import { build, collect, produce } from "../../src/manor.ts";
test("仙府不追溯建造前时间，暂停停产，收取幂等，仓储封顶", () => {
  const s = veteran();
  assert.ok(!build(s, 0));
  clear(s, 0);
  assert.ok(build(s, 0));
  s.paused = true;
  advance(s, s.time + 60000);
  assert.equal(s.stockpile[0], 0);
  s.paused = false;
  advance(s, s.time + 60000);
  assert.equal(s.stockpile[0], 1);
  const e = s.essence;
  collect(s);
  collect(s);
  assert.equal(s.essence, e + 1);
  for (let i = 0; i < 300000; i++) produce(s);
  assert.equal(restore(backup(s)).stockpile[0], 480);
});
import { serve, pledge } from "../../src/union.ts";
test("仙盟任务按实际跨界进度结算，转盟保留、贡献不通用", () => {
  const s = veteran();
  assert.ok(!pledge(s, "crossUnionJoin", 0));
  clear(s, 0);
  for (let i = 0; i < 3; i++) {
    assert.ok(pledge(s, "crossUnionJoin", i));
    serve(s, true);
    assert.equal(s.commissions[i], 0);
    clear(s, 0);
    if (i === 1) clear(s, 0);
    assert.ok(pledge(s, "crossUnionClaim", i));
    assert.ok(!pledge(s, "crossUnionClaim", i));
  }
  assert.ok(!pledge(s, "crossUnionTrade", 0));
  assert.ok(pledge(s, "crossUnionTrade", 2));
  assert.deepEqual(restore(backup(s)).credits, [1, 1, 0]);
});
function promoted() {
  const s = veteran();
  for (let j = 0; j < 3; j++) clear(s, j);
  study(s, 0);
  confer(s);
  return s;
}
function palace(s, j) {
  assert.ok(enterGate(s, j * 3 + 2, true));
  assert.equal(restore(backup(s)).palace, j + 1);
  s.paused = false;
  advance(s, s.time + 40000);
  assert.equal(s.portal, 0);
}
test("仙宫需受封、首胜一次、独立结算不触发连续重刷", () => {
  const s = promoted();
  s.repeatGate = true;
  assert.ok(!enterGate(s, 5, true));
  assert.ok(!enterGate(s, 0, true));
  palace(s, 0);
  assert.equal(s.heartstones, 3);
  palace(s, 0);
  assert.equal(s.heartstones, 4);
  assert.equal(s.passages[2], 1);
  assert.equal(s.thrones[0], 2);
});
import { castRelic, divinePage, arrow, mirror } from "../../src/divine.ts";
test("宫主解锁神器、铸造和升阶消耗、卸下不生效", () => {
  const s = promoted();
  assert.ok(!castRelic(s, 0));
  palace(s, 0);
  assert.ok(castRelic(s, 0));
  assert.ok(castRelic(s, 0));
  assert.ok(!castRelic(s, 0));
  s.turn = 3;
  assert.equal(arrow(s, 100), 160);
  divinePage(s, "crossDivineWear", 0);
  assert.equal(arrow(s, 100), 0);
  restore(backup(s));
  s.godArm = 2;
  assert.throws(() => restore(backup(s)));
  s.divinity[1] = 3;
  assert.equal(mirror(s, 100), 82);
});
test("旧刷宝账本只做完整迁移，界主与宫主分列", () => {
  const s = promoted();
  palace(s, 0);
  assert.equal(s.bossKills[29], 1);
  assert.equal(s.bossKills[41], 1);
  restore(backup(s));
  const old = veteran();
  delete old.portal;
  delete old.portalLoss;
  delete old.passages;
  delete old.essence;
  delete old.lastPortal;
  delete old.repeatGate;
  for (const key of ["bossKills", "bossDark", "bossRare", "bossKept"])
    old[key].length = 29;
  assert.equal(restore(backup(old)).bossKills.length, 45);
  old.bossRare.pop();
  assert.throws(() => restore(backup(old)));
});
