import test from "node:test";
import assert from "node:assert/strict";
import { fresh } from "../../src/world.ts";
import { restore, backup } from "../../src/save.ts";
import { manageGuild as act, hallPanel } from "../../src/guild.ts";
import { standings } from "../../src/council.ts";
function founded() {
  const s = fresh();
  s.unlocked = 1;
  s.gold = 10000;
  assert.ok(act(s, "found", 0, "山海宗"));
  return s;
}
test("立宗后开放战堂，势力随建设与修行变化", () => {
  const s = founded();
  assert.ok(act(s, "facility", 3));
  assert.match(hallPanel(s), /山河沙盘/);
  assert.ok(act(s, "facility", 4));
  assert.match(hallPanel(s), /山海宗（本宗）/);
  const rank = () => standings(s).findIndex((h) => !h.id);
  assert.equal(rank(), 4);
  s.renown = 40;
  act(s, "expand", 0);
  assert.ok(rank() < 4);
  const before = standings(s)[0].power;
  s.elapsedTicks += 1800;
  assert.equal(standings(restore(backup(s)))[0].power, before + 1);
});
import { army } from "../../src/regiment.ts";
test("兵种训练、转职、派出排除与存档边界", () => {
  const s = founded();
  assert.ok(act(s, "recruit", 0));
  assert.ok(act(s, "branch", 0));
  assert.equal(army(s).attack, 3);
  assert.ok(!act(s, "drill", 0));
  s.renown = 4;
  act(s, "expand", 0);
  assert.ok(act(s, "drill", 0));
  act(s, "branch", 1);
  assert.equal(army(s).armor, 4);
  act(s, "send", 0);
  assert.ok(!act(s, "branch", 2));
  assert.equal(army(s).armor, 0);
  assert.deepEqual(restore(backup(s)).drillLevel, s.drillLevel);
  s.corps[2] = 3;
  assert.throws(() => restore(backup(s)));
  delete s.corps;
  delete s.drillLevel;
  assert.equal(restore(backup(s)).corps[0], 0);
});
test("拓荒需要空闲弟子，税收有上限，筑防不追溯加成", () => {
  const s = founded();
  assert.ok(!act(s, "settle", 0));
  act(s, "recruit", 0);
  assert.ok(!act(s, "settle", 2));
  assert.ok(act(s, "settle", 1));
  assert.ok(!act(s, "settle", 1));
  s.elapsedTicks = 599;
  assert.ok(!act(s, "tax", 1));
  const ore = s.ore;
  s.elapsedTicks = 6000;
  assert.ok(act(s, "tax", 1));
  assert.equal(s.ore, ore + 16);
  assert.ok(!act(s, "tax", 1));
  s.elapsedTicks += 600;
  assert.ok(act(s, "fortify", 1));
  assert.equal(s.ore, ore + 14);
  assert.equal(restore(backup(s)).walls[1], 2);
  s.taxStart[1]++;
  assert.throws(() => restore(backup(s)));
});
import { campaignAction, retaliate } from "../../src/campaign.ts";
function ready() {
  const s = founded();
  for (let i = 0; i < 2; i++) {
    act(s, "recruit", 0);
    act(s, "branch", i * 3 + 1);
    act(s, "settle", i);
  }
  return s;
}
function command(s) {
  while (s.marchOn)
    assert.ok(act(s, "orderArmy", (s.marchOn + 6 - s.roundsLeft) % 3));
}
test("攻城需前哨，战中读档、锁兵、胜利和守土单次结算", () => {
  const s = ready();
  assert.ok(!act(s, "marchOn", 4));
  assert.ok(act(s, "marchOn", 2));
  assert.ok(!act(s, "send", 0));
  assert.ok(!campaignAction(s, "orderArmy", 3));
  act(s, "orderArmy", 2);
  const t = restore(backup(s));
  command(t);
  assert.equal(t.lords[2], 0);
  assert.ok(!act(t, "orderArmy", 0));
  t.elapsedTicks += 1200;
  retaliate(t);
  const score = t.renown;
  retaliate(t);
  assert.equal(t.renown, score);
  assert.equal(restore(backup(t)).counterResult[2], 1);
});
test("主动撤军、强攻失败与无人守土失城", () => {
  const s = ready();
  act(s, "marchOn", 3);
  act(s, "withdrawArmy", 0);
  assert.equal(s.warLosses, 1);
  act(s, "send", 0);
  act(s, "marchOn", 3);
  while (s.marchOn) act(s, "orderArmy", 0);
  assert.equal(s.warLosses, 2);
  act(s, "recall", 0);
  act(s, "marchOn", 2);
  command(s);
  act(s, "send", 0);
  act(s, "send", 3);
  s.elapsedTicks += 1200;
  retaliate(s);
  assert.equal(s.lords[2], 1);
  assert.equal(restore(backup(s)).counterResult[2], 2);
});
import { tick } from "../../src/world.ts";
test("交恶议和可免反攻，停战不可重复付费、不能出征，到期可再战", () => {
  const s = ready();
  act(s, "marchOn", 2);
  assert.equal(s.relations[0], 0);
  assert.ok(!act(s, "treaty", 0));
  command(s);
  assert.ok(act(s, "treaty", 0));
  assert.equal(s.counterAt[2], 0);
  assert.equal(restore(backup(s)).counterResult[2], 3);
  const gold = s.gold;
  assert.ok(!act(s, "treaty", 0));
  assert.equal(s.gold, gold);
  act(s, "marchOn", 3);
  act(s, "withdrawArmy", 0);
  act(s, "treaty", 1);
  assert.ok(!act(s, "marchOn", 3));
  s.elapsedTicks += 1800;
  assert.ok(act(s, "marchOn", 3));
  act(s, "withdrawArmy", 0);
  assert.ok(act(s, "giftHouse", 1));
  assert.equal(s.relations[1], 1);
});
test("反攻到点时足额结算失城税，暂停冻结军情", () => {
  const s = ready();
  act(s, "marchOn", 2);
  command(s);
  act(s, "send", 0);
  act(s, "send", 3);
  s.elapsedTicks = 1199;
  s.paused = true;
  tick(s);
  assert.equal(s.lords[2], 0);
  const gold = s.gold;
  s.paused = false;
  tick(s);
  assert.equal(s.gold, gold + 300);
  assert.equal(s.lords[2], 1);
});
import { forecastOrder, defense } from "../../src/campaign.ts";
test("结盟唯一、借道、攻防增援、领取上限与解盟代价", () => {
  const s = ready(),
    before = defense(s, 2);
  assert.ok(!act(s, "joinPact", 0));
  for (let i = 0; i < 2; i++)
    for (let j = 0; j < 3; j++) act(s, "giftHouse", i);
  assert.ok(act(s, "joinPact", 0));
  assert.ok(!act(s, "joinPact", 1));
  assert.ok(!act(s, "marchOn", 2));
  assert.equal(defense(s, 2), before + 4);
  assert.ok(act(s, "marchOn", 4));
  const t = restore(backup(s));
  assert.equal(t.allyHouse, 1);
  assert.equal(
    forecastOrder(t, 1).hit,
    forecastOrder({ ...t, allyHouse: 0 }, 1).hit + 4,
  );
  assert.ok(!act(t, "leavePact", 0));
  act(t, "withdrawArmy", 0);
  t.elapsedTicks += 8400;
  const ore = t.ore;
  assert.ok(act(t, "takeAid", 0));
  assert.equal(t.ore, ore + 12);
  assert.ok(!act(t, "takeAid", 0));
  assert.ok(act(t, "leavePact", 0));
  assert.equal(t.relations[0], 1);
  assert.ok(!act(t, "marchOn", 4));
  t.allyHouse = 1;
  assert.throws(() => restore(backup(t)));
});
import { advance, limit } from "../../src/save.ts";
test("八小时离线与分段结算守土一致，无重复守城收益", () => {
  const s = ready();
  act(s, "marchOn", 2);
  command(s);
  const t = restore(backup(s));
  advance(s, s.time + limit);
  for (let i = 0; i < 8; i++) advance(t, t.time + limit / 8);
  assert.deepEqual(t, s);
  assert.equal(s.counterResult[2], 1);
  assert.equal(s.renown, 5);
  assert.deepEqual(restore(backup(s)).lords, s.lords);
});
test("六弟子三兵种能攻下全境，逐回合存档，筑防后守住全部据点", () => {
  let s = ready();
  s.renown = 12;
  s.ore = 100;
  for (let i = 0; i < 4; i++) assert.ok(act(s, "expand", 0));
  for (let i = 2; i < 6; i++) {
    act(s, "recruit", 0);
    act(s, "branch", i * 3 + (i % 3));
  }
  for (let i = 0; i < 6; i++) assert.ok(act(s, "drill", i));
  for (let i = 2; i < 6; i++) {
    assert.ok(act(s, "marchOn", i));
    while (s.marchOn) {
      s = restore(backup(s));
      act(s, "orderArmy", (6 - s.roundsLeft + i) % 3);
    }
    assert.equal(s.lords[i], 0);
    assert.ok(act(s, "fortify", i));
  }
  s.elapsedTicks += 1200;
  retaliate(s);
  assert.deepEqual(s.counterResult.slice(2), [1, 1, 1, 1]);
  assert.equal(standings(s)[0].id, 0);
});
