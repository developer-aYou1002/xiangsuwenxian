import test from "node:test";
import assert from "node:assert/strict";
import { fresh, tick, travel } from "../../src/world.ts";
import { advance, restore, backup } from "../../src/save.ts";
import { party } from "../../src/journey.ts";
import { mission, hunt } from "../../src/missions.ts";
test("派遣互斥、暂停与离线到期、不可重复领奖", () => {
  const s = fresh();
  s.bond = [1, 1, 1, 1];
  s.team = [4, 0];
  assert.ok(!mission(s, "send", 9));
  for (let i = 0; i < 3; i++) assert.ok(mission(s, "send", i * 4));
  assert.ok(!party(s, "swap", 0));
  s.paused = true;
  advance(s, s.time + 1800000);
  assert.ok(!mission(s, "return", 0));
  s.paused = false;
  advance(s, s.time + 28800000);
  const b = restore(backup(s));
  for (let i = 0; i < 3; i++) {
    assert.ok(mission(b, "return", i));
    assert.ok(!mission(b, "return", i));
  }
  assert.equal(b.herbs - s.herbs, 40);
  assert.equal(b.ore - s.ore, 48);
  assert.equal(b.dust - s.dust, 120);
  assert.ok(party(b, "swap", 0));
});
test("通缉只计接取后的目标，放弃清零", () => {
  const s = fresh();
  mission(s, "accept", 1);
  hunt(s, 0);
  assert.equal(s.hunted, 0);
  hunt(s, 1);
  mission(s, "abandon", 0);
  assert.equal(s.hunted, 0);
  mission(s, "accept", 3);
  hunt(s, 3);
  assert.ok(mission(s, "collect", 0));
  assert.equal(s.dust, 10);
  assert.ok(!mission(s, "collect", 0));
});
import { story, signature } from "../../src/legends.ts";
import { bind } from "../../src/treasures.ts";
import { manage, drop } from "../../src/loot.ts";
import { configure } from "../../src/tactics.ts";
test("八段奇遇门槛、旧战报扩容、配装、法宝与五人离线", () => {
  const s = fresh();
  assert.ok(!story(s, 0));
  assert.ok(!party(s, "invite", 4));
  Object.assign(s, {
    level: 8,
    unlocked: 11,
    solved: 1,
    returned: 1,
    ruins: 1,
    tower: 1,
    clears: 1,
    spirit: 1,
  });
  s.aptitude[0] = 60;
  s.blood[0] = 1;
  s.totals[5] = 35;
  for (let j = 0; j < 8; j++) {
    assert.ok(story(s, j));
    assert.ok(story(s, j));
    assert.ok(!story(s, j));
  }
  assert.equal(s.totals[13], 35);
  s.refined[0] = 1;
  assert.ok(bind(s, 12, 0));
  drop(s, true, 3);
  assert.ok(manage(s, "don", 1, 12));
  configure(s, "plan", 2);
  for (const group of [4, 8]) {
    for (let j = group; j < group + 4; j++) assert.ok(party(s, "swap", j));
    const b = restore(backup(s));
    advance(b, s.time + 40000);
    for (let n = 0; n < 400; n++) {
      tick(s);
      restore(backup(s));
    }
    s.time = b.time;
    assert.deepEqual(s, b);
    for (let j = group; j < group + 4; j++) {
      assert.ok(s.attacks[j]);
      party(s, "swap", j);
    }
  }
  s.chapters[7] = 0;
  assert.throws(() => restore(backup(s)));
});
test("八名道友专属技能逐一触发", () => {
  const s = fresh();
  s.hp = 30;
  s.enemy = 10;
  s.threat = Array(13).fill(0);
  const run = (id) => signature(s, id, 6, 10, 100, 100);
  run(5);
  assert.ok(s.sealNext);
  run(6);
  assert.equal(s.inner, 8);
  run(7);
  assert.equal(s.hp, 50);
  assert.equal(run(8).damage, 30);
  run(9);
  assert.equal(s.threat[9], 100);
  run(10);
  assert.equal(s.poison, 6);
  assert.equal(run(11).area, 10);
  assert.equal(run(12).damage, 40);
});
import { compose, perform, decode, encode } from "../../src/creation.ts";
test("配方门槛、27种招式、组合与存档", () => {
  const s = fresh();
  s.ore = 15;
  assert.ok(!compose(s, "combine", 1));
  s.manual.fill(3);
  for (const n of [1, 0, 2]) {
    assert.ok(compose(s, "combine", n));
    assert.ok(!compose(s, "combine", n));
  }
  assert.equal(s.ore, 0);
  s.turn = 3;
  for (let v = 1; v <= 27; v++) {
    const parts = decode(v);
    assert.equal(encode(parts), v);
    parts.forEach((k, j) => compose(s, "part", j * 3 + k));
    compose(s, "write", 0);
    s.hp = 30;
    s.sealNext = false;
    const out = perform(s, true, 100);
    assert.ok(out.hit > 0);
    assert.equal(!!out.area, !!parts[2]);
    assert.equal(s.sealNext, parts[0] === 1);
    assert.equal(s.hp > 30, parts[0] === 2);
    restore(backup(s));
  }
  s.inner = 20;
  assert.equal(perform(s, true, 100).hit, 0);
  s.scrolls[0] = 28;
  assert.throws(() => restore(backup(s)));
});
