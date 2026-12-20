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
import { slot, selected, activeKey, reserve } from "../../src/slots.ts";
import { persist, openSave, key } from "../../src/save.ts";
test("旧档留在一号，角色槽、自动备份和覆盖前备份相互隔离", () => {
  const data = new Map(),
    db = {
      getItem: (k) => data.get(k) ?? null,
      setItem: (k, v) => data.set(k, v),
    };
  const a = w.fresh();
  a.gold = 80;
  persist(db, a);
  assert.equal(selected(db), 0);
  assert.equal(openSave(slot(db, 0)).state.gold, 80);
  const b = slot(db, 1);
  a.gold = 300;
  persist(b, a);
  reserve(b, a);
  a.gold = 250;
  persist(b, a);
  b.setItem(key, "bad");
  db.setItem(activeKey, "1");
  assert.equal(selected(db), 1);
  assert.equal(openSave(b).state.gold, 300);
  assert.equal(restore(b.getItem(key + ".safe")).gold, 300);
  assert.equal(openSave(db).state.gold, 80);
  assert.throws(() => slot(db, 4));
});
import { portable, comparison, decode } from "../../src/transfer.ts";
test("迁移兼容 JSON 与文本，提示回退风险，拒绝坏档和错误版本", () => {
  const s = w.fresh();
  assert.deepEqual(decode(portable(s)), s);
  assert.deepEqual(decode(backup(s)), s);
  assert.match(comparison({ ...s, kills: 2 }, s, 1), /注意.*\n本机角色 2/);
  assert.throws(() => decode(portable(s).replace('"format":1', '"format":2')));
  assert.throws(() => decode(portable(s).slice(1)));
});
import { theme, phrase } from "../../src/soundscape.ts";
test("六组旋律按区域、城镇、首领和跨界切换，分轨音量有上限", () => {
  const s = w.fresh();
  assert.equal(theme(s, false), 0);
  s.stage = 9;
  assert.equal(theme(s, false), 2);
  assert.equal(theme(s, true), 3);
  s.portal = 2;
  assert.equal(theme(s, false), 5);
  s.wave = 3;
  assert.equal(theme(s, false), 4);
  assert.equal(
    new Set(
      Array.from({ length: 6 }, (_, i) =>
        JSON.stringify(Array.from({ length: 16 }, (_, n) => phrase(i, n))),
      ),
    ).size,
    6,
  );
  assert.throws(() => restore(backup({ ...w.fresh(), fxVolume: 5 })));
});
test("所有画质的离线推进完全相同", () => {
  const s = w.fresh(),
    copies = [0, 1, 2].map((detailLevel) =>
      restore(backup({ ...s, detailLevel })),
    );
  for (const a of copies) {
    advance(a, s.time + 60000);
    a.detailLevel = 0;
    assert.deepEqual(a, copies[0]);
  }
  assert.throws(() => restore(backup({ ...s, detailLevel: 3 })));
});
import { quickStatus, bindings } from "../../src/mobile.ts";
test("手机战况跟随集火与模式，键盘绑定独立", () => {
  const s = w.fresh();
  s.markSide = 1;
  assert.match(quickStatus(s, 100), /随从 9/);
  s.trial = 1;
  assert.match(quickStatus(s, 100), /渡劫/);
  assert.equal(new Set(Object.values(bindings)).size, 7);
});
