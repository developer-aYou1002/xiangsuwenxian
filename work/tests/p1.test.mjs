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
