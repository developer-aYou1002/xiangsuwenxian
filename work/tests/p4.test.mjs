import { test } from "node:test";
import assert from "node:assert/strict";
import * as w from "../../src/world.ts";
import { restore, backup } from "../../src/save.ts";
import { ladder, title, rank } from "../../src/realms.ts";
test("逐阶修为、余量与跨版本境界恢复", () => {
  const s = w.fresh();
  s.unlocked = 11;
  s.jade = 28;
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
  assert.equal(s.jade, 0);
  assert.equal(title(s), "飞升");
  delete s.late;
  assert.equal(title(restore(backup(s))), "飞升");
  s.late = 1;
  assert.throws(() => restore(backup(s)));
});
import { prepareRite, support } from "../../src/rites.ts";
test("备战扣料、切阵、派遣与护法", () => {
  const s = w.fresh();
  s.level = 5;
  s.xp = 2000;
  s.unlocked = 6;
  assert.ok(!w.breakthrough(s));
  assert.ok(!prepareRite(s, 0));
  s.herbs = 3;
  s.ore = 2;
  s.bond[0] = 1;
  for (const i of [0, 1, 2, 4]) assert.ok(prepareRite(s, i));
  assert.equal(s.ore + s.herbs, 0);
  assert.deepEqual(support(s), { attack: 6, life: 51, aid: 6 });
  s.jobs[0] = 1;
  assert.equal(support(s).aid, 0);
  assert.ok(!prepareRite(s, 4));
});
