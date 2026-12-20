import assert from "node:assert/strict";
import test from "node:test";
import { fresh, tick } from "../../src/world.ts";
import { restore, backup, advance } from "../../src/save.ts";
import { breed, deliver, nursery } from "../../src/nursery.ts";
function pair() {
  const s = fresh();
  s.gold = 2000;
  s.herbs = 100;
  s.ore = 100;
  s.dust = 100;
  s.spirit = 1;
  s.aptitude[0] = 60;
  s.aptitude[1] = 90;
  s.blood[0] = s.blood[1] = 1;
  return s;
}
test("繁育锁定亲本、离线与暂停、不可重领、旧档补齐", () => {
  const s = pair();
  for (const k of Object.keys(nursery())) delete s[k];
  const v = restore(backup(s));
  assert.ok(!breed(v, 0) && !breed(v, 2) && breed(v, 1) && !breed(v, 1));
  assert.equal(v.gold, 1820);
  assert.equal(v.herbs, 92);
  v.spirit = 2;
  v.paused = true;
  advance(v, v.time + 60000);
  assert.ok(!deliver(v));
  v.paused = false;
  advance(v, v.time + 60000);
  const t = restore(backup(v));
  const seed = t.seed;
  assert.ok(deliver(t) && !deliver(t));
  assert.equal(t.seed, seed);
  assert.ok(t.aptitude[0] >= 75 && t.aptitude[0] <= 85);
  assert.equal(restore(backup(t)).parentage[0], 2);
  t.sire = 1;
  assert.throws(() => restore(backup(t)));
});
