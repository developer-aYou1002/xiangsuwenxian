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
import { arrangePiece, craftPiece, comfort } from "../../src/interior.ts";
test("家具制作扣费，摆放不可覆盖，移动收纳与扩建解锁", () => {
  const s = cottage();
  assert.ok(craftPiece(s, 2) && !craftPiece(s, 2));
  assert.equal(s.timber, 38);
  assert.equal(s.gold, 4880);
  assert.ok(!arrangePiece(s, 4, 1) && !arrangePiece(s, 0, 5));
  assert.ok(arrangePiece(s, 0, 1) && !arrangePiece(s, 1, 1));
  assert.ok(arrangePiece(s, 0, 2) && arrangePiece(s, 2, 1));
  assert.ok(expandHouse(s) && arrangePiece(s, 1, 8));
  assert.equal(comfort(restore(backup(s))), 3);
  assert.ok(arrangePiece(s, 2, 0));
  assert.equal(s.decor[2], 1);
  s.placedAt[1] = 2;
  assert.throws(() => restore(backup(s)));
});
