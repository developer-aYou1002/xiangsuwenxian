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
import { preview } from "../../src/batch.ts";
test("批量操作只修改副本，逐笔扣费，无超支或降级", () => {
  const s = w.fresh();
  s.gold = 100;
  s.found = [1, 2, 1];
  const wear = preview(s, 0);
  assert.deepEqual(wear.s.worn, s.found);
  assert.equal(preview(wear.s, 0).count, 0);
  const plan = preview(s, 1);
  assert.equal(plan.price, 54);
  assert.deepEqual(plan.s.forge, [1, 1, 1]);
  assert.equal(s.gold, 100);
  assert.equal(preview(s, 2).price, 75);
  const a = restore(
    readFileSync(new URL("./party-save.json", import.meta.url), "utf8"),
  );
  for (const g of a.bag) g.durability = 50;
  const b = preview(a, 3);
  assert.equal(b.price, b.count * 100);
  assert.equal(a.bag.length, b.s.bag.length);
  restore(backup(b.s));
});
import { readFileSync } from "node:fs";
