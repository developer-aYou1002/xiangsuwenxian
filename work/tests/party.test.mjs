import test from "node:test";
import assert from "node:assert/strict";
import * as w from "../../src/world.ts";
import { party } from "../../src/journey.ts";
import { allyStats, advanceAlly, earn, growth } from "../../src/followers.ts";
import { restore, backup, advance } from "../../src/save.ts";
function recruit() {
  const s = w.fresh();
  s.gold = 500;
  s.unlocked = 3;
  for (let i = 0; i < 4; i++) assert.ok(party(s, "invite", i));
  party(s, "swap", 0);
  return s;
}
test("道友独立成长、境界封顶、溢出经验、旧档迁移", () => {
  const s = recruit();
  const old = structuredClone(s);
  for (const k in growth()) delete old[k];
  assert.deepEqual(restore(backup(old)), s);
  const start = allyStats(s, 0);
  earn(s, 1000);
  assert.deepEqual(s.allyLevel, [4, 0, 0, 0]);
  const before = s.allyXP[0];
  s.gold = 59;
  assert.ok(!advanceAlly(s, 0));
  s.gold++;
  assert.ok(advanceAlly(s, 0));
  assert.equal(s.gold, 0);
  assert.equal(s.allyRealm[0], 1);
  assert.ok(allyStats(s, 0).atk > start.atk && s.allyXP[0] < before);
  assert.deepEqual(restore(backup(s)), s);
  assert.throws(() => restore(backup({ ...s, allyRealm: [8, 0, 0, 0] })));
});
