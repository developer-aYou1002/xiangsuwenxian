import test from "node:test";
import assert from "node:assert/strict";
import * as w from "../../src/world.ts";
import * as j from "../../src/journey.ts";
import { backup, restore, advance } from "../../src/save.ts";
test("旧档兼容，外观随境界与收集解锁", () => {
  const old = w.fresh();
  for (const k in j.journey()) delete old[k];
  const s = restore(backup(old));
  assert.equal(j.look(s), 2);
  assert.ok(!j.choose(s, 4));
  s.level = 1;
  assert.equal(j.look(s), 1);
  s.level = 3;
  assert.equal(j.look(s), 3);
  s.found = [3, 3, 3];
  for (let i = 1; i <= 8; i++) {
    assert.ok(j.choose(s, i));
    assert.equal(j.look(restore(backup(s))), i);
  }
  assert.throws(() => restore(backup({ ...s, skin: 9 })));
});
