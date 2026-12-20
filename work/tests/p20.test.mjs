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
import { gather, resources, diagnosis } from "../../src/guide.ts";
test("诊断读取实际掉落、材料和关卡，保护在途探索", () => {
  const s = w.fresh();
  s.found[1] = 1;
  assert.match(diagnosis(s), /换装/);
  s.unlocked = 6;
  assert.match(resources(s), /循环第 6 关/);
  assert.ok(!gather(s, 7));
  assert.ok(gather(s, 5));
  assert.equal(s.auto, false);
  s.mode = 1;
  assert.ok(!gather(s, 0));
  assert.equal(s.stage, 5);
});
import { snapshot, remember, awayPage } from "../../src/away.ts";
test("离线报告只用实际收益，保存前后相同，短暂离开不覆盖", () => {
  const s = w.fresh(),
    before = snapshot(s);
  const result = advance(s, s.time + 90000);
  remember(s, before, result.seconds);
  assert.ok(awayPage(s).includes("铜钱 +" + result.gold));
  assert.ok(awayPage(s).includes("掉落时入袋 " + s.bagged));
  remember(s, snapshot(s), 5);
  assert.equal(s.awaySeconds, 90);
  assert.equal(awayPage(restore(backup(s))), awayPage(s));
});
