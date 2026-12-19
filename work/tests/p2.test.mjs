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
