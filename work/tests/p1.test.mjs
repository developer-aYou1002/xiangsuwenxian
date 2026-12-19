import test from "node:test";
import assert from "node:assert/strict";
import { fresh, tick, travel } from "../../src/world.ts";
import { restore, backup, advance } from "../../src/save.ts";
import { cast, configure, tactics } from "../../src/tactics.ts";
function party() {
  const s = fresh();
  s.team = [1, 2];
  s.bond = [1, 1, 0, 0];
  return s;
}
test("群疗优先级、斩杀、打断及独立冷却", () => {
  const s = party();
  s.wave = 3;
  s.round = 2;
  s.hp = 40;
  s.wounds[1] = 80;
  s.enemy = 10;
  assert.equal(cast(s, 0, 100, 120, false, 10), 0);
  assert.equal(s.hp, 58);
  assert.equal(s.wounds[1], 62);
  assert.equal(s.spellCD[0], 70);
  assert.equal(cast(s, 0, 100, 120, false, 10), 0);
  configure(s, "plan", 3);
  cast(s, 1, 100, 120, false, 10);
  assert.ok(s.sealNext);
  s.spellCD[1] = 0;
  configure(s, "first", 5);
  assert.equal(cast(s, 1, 100, 120, false, 10), 30);
  s.order[0] = s.order[1];
  assert.throws(() => restore(backup(s)));
});
test("旧档补齐策略、自动用丹与离线重放", () => {
  const s = party();
  for (const k of Object.keys(tactics())) delete s[k];
  Object.assign(s, restore(backup(s)));
  s.herbs = 4;
  configure(s, "brew", 0);
  s.hp = 25;
  tick(s);
  assert.equal(s.medicine, 0);
  assert.equal(s.hp, 60);
  assert.equal(s.herbs, 2);
  const b = restore(backup(s));
  for (let n = 0; n < 1000; n++) tick(s);
  advance(b, s.time + 100000);
  s.time = b.time;
  assert.deepEqual(s, b);
});
test("整关战报不含溢伤、召唤或过波回春，撤离留档", () => {
  const s = fresh();
  s.hp = 60;
  s.enemy = 1;
  s.flank = [1, 1, 0, 0];
  s.phase = 11;
  tick(s);
  assert.equal(s.totals[0], 3);
  for (let n = 0; n < 4; n++) tick(s);
  assert.equal(s.totals[5], 0);
  travel(s, 0);
  assert.equal(s.previous[0], 3);
  assert.equal(s.lastDuration, 5);
  assert.ok(!s.totals.some(Boolean));
  assert.deepEqual(restore(backup(s)), s);
});
test("医修有效群疗和主角致死承伤", () => {
  const s = party();
  s.hp = 40;
  s.wounds[0] = 1;
  s.cooldown[0] = 5;
  s.phase = 5;
  tick(s);
  assert.equal(s.totals[7], 13);
  const b = fresh();
  b.phase = 15;
  b.hp = 1;
  tick(b);
  assert.equal(b.totals[10], 1);
  for (let i = 0; i < 3; i++) tick(b);
  assert.equal(b.result, 2);
  assert.equal(b.previous[10], 1);
});
import { refine, pulse, guard, bind } from "../../src/treasures.ts";
test("八件本命法宝作用独立、消耗、转交及冲突拒绝", () => {
  const s = party();
  assert.ok(!refine(s, 0));
  s.gold = 1000;
  s.ore = 16;
  for (let i = 0; i < 8; i++) {
    assert.ok(refine(s, i));
    assert.ok(bind(s, 0, i));
    s.hp = 50;
    s.wave = 3;
    s.ward = 10;
    let dmg = 0,
      splash = 0;
    for (let k = 0; k < 6; k++) {
      const a = pulse(s, 0, 100);
      dmg += a.damage;
      splash += a.area;
    }
    assert.equal(dmg, [28, 0, 0, 0, 0, 0, 30, 18][i]);
    assert.equal(splash, i === 4 ? 24 : 0);
    assert.equal(guard(s, 0, 100), i === 1 ? 96 : 100);
    assert.equal(s.hp, i === 3 ? 68 : i === 5 ? 70 : 50);
    if (i === 2) assert.equal(s.poison, 6);
    if (i === 6) assert.equal(s.ward, 0);
  }
  assert.equal(s.ore, 0);
  assert.equal(s.gold, 200);
  assert.ok(s.sealNext);
  bind(s, 1, 7);
  assert.equal(s.destiny[0], 0);
  assert.equal(s.destiny[1], 8);
  s.wave = 0;
  s.ward = 0;
  restore(backup(s));
  s.destiny[0] = 8;
  assert.throws(() => restore(backup(s)));
});
test("法宝群攻与队友治疗进入战报", () => {
  const s = party();
  s.refined[5] = 1;
  s.destiny[0] = 6;
  s.pulseCount[5] = 2;
  s.wounds[1] = 12;
  s.phase = 11;
  tick(s);
  assert.equal(s.totals[5], 10);
  assert.equal(s.wounds[1], 2);
  const b = fresh();
  b.refined[4] = 1;
  b.destiny[0] = 5;
  b.phase = 11;
  tick(b);
  assert.deepEqual(b.flank, [2, 2, 0, 0]);
});
