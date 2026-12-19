import { test } from "node:test";
import assert from "node:assert/strict";
import * as w from "../../src/world.ts";
import { restore, backup } from "../../src/save.ts";
import { ladder, title, rank } from "../../src/realms.ts";
test("逐阶修为、余量与跨版本境界恢复", () => {
  const s = w.fresh();
  s.unlocked = 11;
  for (const row of ladder.slice(0, -1)) {
    row.forEach((name, i) => {
      s.xp = Math.ceil((i * w.need(s)) / row.length);
      assert.equal(title(s), name);
      assert.ok(!w.breakthrough(s));
    });
    const old = rank(s);
    s.xp = w.need(s) + 1;
    assert.ok(w.breakthrough(s));
    assert.equal(rank(restore(backup(s))), old + 1);
    assert.equal(s.xp, 1);
  }
  assert.equal(title(s), "飞升");
  delete s.late;
  assert.equal(title(restore(backup(s))), "飞升");
  s.late = 1;
  assert.throws(() => restore(backup(s)));
});
