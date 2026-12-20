import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { restore, backup, advance } from "../../src/save.ts";
import { tick, fresh } from "../../src/world.ts";
import { schedule, weekOf, realmAt, weekLabel } from "../../src/season.ts";
const monday = Date.parse("2026-12-21T00:00:00+08:00");
function veteran() {
  const s = restore(readFileSync("work/tests/party-save.json", "utf8"));
  s.paused = false;
  s.time = monday - 1;
  return s;
}
test("北京时间跨周、跨年、四境轮换与日历回拨保护", () => {
  const s = veteran(),
    w = weekOf(s);
  assert.match(schedule(s), /2026-12-14 至 2026-12-20/);
  s.time++;
  assert.equal(weekOf(s), w + 1);
  assert.equal(weekLabel(w + 2), "2026-12-28 至 2027-01-03");
  assert.equal(new Set([0, 1, 2, 3].map((k) => realmAt(w + k))).size, 4);
  s.calendar = Math.floor((monday + 28800000) / 86400000);
  s.time -= 86400000;
  assert.equal(weekOf(s), w + 1);
});
import { setOut, options, takeRoad, expedition } from "../../src/expedition.ts";
import { finish } from "../../src/surge.ts";
function wave(s, path = 0) {
  assert.ok(takeRoad(s, options(s)[path]));
  for (let i = 0; i < 1000 && s.venture && !s.fork; i++) tick(s);
  assert.ok(!s.venture || s.fork);
}
test("远征锁定周次，分支不随读档改变，跨周首通不重复", () => {
  const s = veteran(),
    seed = s.seed,
    jade = s.jade;
  assert.ok(!setOut(fresh()) && setOut(s) && !setOut(s));
  assert.ok(!takeRoad(s, 9));
  assert.deepEqual(options(restore(backup(s))), options(s));
  const start = s.runWeek;
  s.time = monday + 1000;
  for (let run = 0; run < 3; run++) {
    if (run) assert.ok(setOut(s));
    for (let i = 0; i < 5; i++) wave(s);
    assert.equal(s.outcome, 1);
    assert.equal(s.wonWeek, start + Number(run > 0));
    assert.equal(s.jade, jade + (run ? 10 : 5));
    assert.equal(s.seed, seed);
    restore(backup(s));
  }
});
test("周常整组旧档迁移、非法分支拒绝、撤离清理", () => {
  const s = veteran();
  for (const k of Object.keys(expedition())) delete s[k];
  const t = restore(backup(s));
  assert.equal(t.departures, 0);
  setOut(t);
  t.routeSteps[1] = 2;
  assert.throws(() => restore(backup(t)));
  t.routeSteps[1] = 0;
  takeRoad(t, options(t)[1]);
  restore(backup(t));
  finish(t, 3);
  assert.equal(restore(backup(t)).routeSeed, 0);
});
import { fieldForce, harmTotal, injure } from "../../src/casualties.ts";
test("险道伤势与剩余防线带入下关，撤离不污染主线", () => {
  const s = veteran();
  const hp = s.hp;
  setOut(s);
  const atk = s.force;
  wave(s, 1);
  assert.equal(s.fork, 1);
  assert.ok(harmTotal(s) >= 1);
  const t = restore(backup(s)),
    left = t.fort,
    damage = fieldForce(t);
  assert.ok(damage < atk);
  takeRoad(t, options(t)[0]);
  assert.equal(t.fort, left);
  assert.equal(fieldForce(t), damage);
  injure(t, 100);
  assert.ok(t.injuries.every((v) => v <= 3));
  finish(t, 3);
  assert.equal(harmTotal(t), 0);
  assert.equal(t.hp, hp);
  t.injuries[0] = 1;
  assert.throws(() => restore(backup(t)));
});
test("同关防线多次受击只添一次伤", () => {
  const s = veteran();
  setOut(s);
  takeRoad(s, options(s)[0]);
  s.assist = false;
  s.march.fill(0);
  s.force = 1;
  for (let i = 0; i < 12; i++) tick(s);
  assert.ok(s.fort < s.fortMax);
  assert.equal(harmTotal(s), 1);
  assert.ok(restore(backup(s)).lineHit);
});
import { usePack } from "../../src/provisions.ts";
import { evacLoot } from "../../src/expedition.ts";
test("军需仅在营地消耗，疗伤、清冷却、修复上限与撤离防重", () => {
  const s = veteran();
  setOut(s);
  assert.ok(!usePack(s, 0) && !usePack(s, 1) && !usePack(s, 2));
  wave(s, 1);
  const n = harmTotal(s);
  assert.ok(usePack(s, 1));
  assert.equal(harmTotal(s), Math.max(0, n - 2));
  s.fort--;
  assert.ok(usePack(s, 0));
  assert.equal(s.fort, s.fortMax);
  s.blast = 5;
  assert.ok(!usePack(s, 2));
  takeRoad(s, options(s)[1]);
  assert.ok(!usePack(s, 1));
  const gold = s.gold,
    dust = s.dust,
    r = evacLoot(s);
  finish(s, 3);
  finish(s, 3);
  assert.equal(s.gold, gold + r.gold);
  assert.equal(s.dust, dust + r.dust);
  assert.equal(restore(backup(s)).rations, 0);
});
test("驿道补给、清令、败退无战利品", () => {
  const s = veteran();
  setOut(s);
  while (options(s)[0] !== 2) {
    finish(s, 3);
    setOut(s);
  }
  wave(s);
  assert.equal(s.rations, 3);
  s.freeze = 30;
  assert.ok(usePack(s, 2));
  assert.equal(s.freeze, 0);
  const gold = s.gold;
  takeRoad(s, options(s)[0]);
  s.force = 1;
  s.armor = 0;
  s.fort = 1;
  s.assist = false;
  s.march.fill(0);
  for (let i = 0; i < 20 && s.venture; i++) tick(s);
  assert.equal(s.outcome, 2);
  assert.equal(s.gold, gold);
  assert.equal(s.rations, 0);
});
import { decree, wind, realmPulse, shell } from "../../src/season.ts";
test("四境特规只影响本局，冻结与剑雨可抵消，回魂不复活", () => {
  const s = veteran();
  assert.equal(decree(s), -1);
  setOut(s);
  takeRoad(s, options(s)[0]);
  s.runWeek = 2000;
  assert.equal(wind(s, 0), 2);
  assert.equal(wind(s, 3), 0);
  s.runWeek++;
  s.clockwise = 30;
  assert.ok(realmPulse(s) > 0);
  s.freeze = 78;
  assert.equal(realmPulse(s), 0);
  s.runWeek++;
  assert.equal(shell(s), 1);
  s.freeze = 0;
  assert.equal(shell(s), 0.75);
  s.runWeek++;
  s.clockwise = 20;
  s.swarm[0] = 0;
  s.swarm[1] = 1;
  s.blast = 60;
  realmPulse(s);
  assert.equal(s.swarm[1], 1);
  s.blast = 0;
  realmPulse(s);
  assert.ok(s.swarm[1] > 1);
  assert.equal(s.swarm[0], 0);
  finish(s, 3);
  assert.equal(decree(s), -1);
});
import { wearCrest } from "../../src/crests.ts";
import { stats } from "../../src/world.ts";
test("外观按出发周解锁，重复通关不重复计数，换周保留且不增战力", () => {
  const s = veteran();
  setOut(s);
  const id = (s.runWeek % 4) + 1;
  assert.ok(!wearCrest(s, id));
  s.time = monday;
  for (let k = 0; k < 5; k++) wave(s);
  const before = stats(s);
  assert.ok(wearCrest(s, id));
  assert.deepEqual(stats(s), before);
  assert.equal(restore(backup(s)).wornCrest, id);
  assert.ok(!wearCrest(s, (id % 4) + 1));
  assert.ok(wearCrest(s, 0));
  s.wornCrest = (id % 4) + 1;
  assert.throws(() => restore(backup(s)));
});
import { journalPage } from "../../src/warJournal.ts";
test("战册仅计战斗时间，滚动保留十条，首通与个人纪录持久化", () => {
  const s = veteran();
  setOut(s);
  for (let i = 0; i < 100; i++) tick(s);
  assert.equal(s.expeditionTime, 0);
  for (let i = 0; i < 5; i++) wave(s);
  const best = s.bestMerit,
    fast = s.swiftest;
  assert.ok(best > 0 && fast > 0);
  assert.match(journalPage(s), /首通灵玉/);
  for (let i = 0; i < 11; i++) {
    setOut(s);
    finish(s, 3);
  }
  assert.equal(journalPage(s).match(/<article>/g).length, 10);
  assert.equal(restore(backup(s)).swiftest, fast);
  assert.equal(s.bestMerit, best);
  s.runLog[6]++;
  assert.throws(() => restore(backup(s)));
});
test("拒绝篡改远征强度和异常周历，普通试炼不受影响", () => {
  const s = veteran();
  setOut(s);
  takeRoad(s, options(s)[1]);
  s.mobMax++;
  assert.throws(() => restore(backup(s)));
  const t = veteran();
  t.calendar = 1e14;
  assert.throws(() => restore(backup(t)));
});
