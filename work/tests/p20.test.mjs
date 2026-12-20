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
