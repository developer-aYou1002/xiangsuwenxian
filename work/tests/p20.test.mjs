import test from "node:test";
import assert from "node:assert/strict";
import * as w from "../../src/world.ts";
import { restore, backup, advance } from "../../src/save.ts";
import { pin, favorites, directory } from "../../src/hub.ts";
test("收藏有上限，支持删除和旧档", () => {
  const s = w.fresh();
  for (let i = 0; i < 3; i++) assert.ok(pin(s, i));
  assert.equal(pin(s, 3), false);
  assert.ok(pin(s, 1));
  assert.equal(favorites(restore(backup(s))).length, 2);
  assert.match(directory(s), /十地地图/);
  delete s.pins;
  assert.equal(restore(backup(s)).pins, 0);
});
import { objective, guide } from "../../src/guide.ts";
test("真实新手步骤、跳过与飞升指引", () => {
  const s = w.fresh();
  assert.equal(objective(s)[0], "击败首波");
  while (!s.wins) w.tick(s);
  assert.equal(objective(s)[0], "穿戴首件装备");
  s.skipLessons = true;
  assert.ok(restore(backup(s)).skipLessons);
  assert.match(guide(s), /恢复新手/);
  s.level = 8;
  assert.match(objective(s)[0], /探索四界/);
});
