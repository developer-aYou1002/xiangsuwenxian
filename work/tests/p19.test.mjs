import assert from "node:assert/strict";
import test from "node:test";
import { fresh, tick } from "../../src/world.ts";
import { restore, backup, advance } from "../../src/save.ts";
import { expandHouse, yardPage } from "../../src/yard.ts";
function cottage() {
  const s = fresh();
  s.gold = 5000;
  s.timber = 40;
  s.herbs = 80;
  return s;
}
test("旧档获得小筑，扩建扣费且受上限限制", () => {
  const old = fresh();
  delete old.houseTier;
  const t = restore(backup(old));
  assert.equal(t.houseTier, 1);
  assert.ok(!expandHouse(t));
  const s = cottage();
  assert.ok(expandHouse(s) && expandHouse(s) && !expandHouse(s));
  assert.equal(s.gold, 3500);
  assert.equal(s.timber, 28);
  assert.match(yardPage(restore(backup(s)), "yard", 0), /栖霞山庄/);
  s.houseTier = 4;
  assert.throws(() => restore(backup(s)));
});
