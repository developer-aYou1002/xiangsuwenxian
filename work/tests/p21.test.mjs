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
