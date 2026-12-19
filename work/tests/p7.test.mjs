import { test } from "node:test";
import assert from "node:assert/strict";
import { fresh, travel } from "../../src/world.ts";
import { restore, backup } from "../../src/save.ts";
import { drop, manage } from "../../src/loot.ts";
import { catalog } from "../../src/catalog.ts";
test("十地首领专属灵装按入囊点亮，分解后读档仍保留", () => {
  const s = fresh();
  s.seed = 42;
  s.region = 1;
  for (let j = 0; j < 250 && !s.collected.slice(0, 3).every(Boolean); j++) {
    drop(s, true, 3);
    const g = s.bag[0];
    assert.ok(manage(s, "scrap", g.id));
  }
  assert.equal(
    s.collected.reduce((a, b) => a + b),
    3,
  );
  assert.match(catalog(restore(backup(s))), /篁影剑.*已集/);
});
import { track } from "../../src/catalog.ts";
import { readFileSync } from "node:fs";
import { advance } from "../../src/save.ts";
const veteran = () => ({
  ...restore(readFileSync("work/tests/party-save.json", "utf8")),
  paused: false,
});
test("追踪保留推进偏好，离线循环十地并锁定目标", () => {
  const s = veteran(),
    auto = s.auto;
  assert.ok(!track(s, 29));
  assert.ok(track(s, 0));
  advance(s, s.time + 180000);
  assert.ok(s.conquests[0] > 1);
  assert.equal(s.region, 1);
  assert.equal(restore(backup(s)).target, 1);
  assert.ok(track(s, 0));
  assert.equal(s.target, 0);
  assert.equal(s.auto, auto);
});
test("限定装备只在对应难度首领产出，追踪不可绕过难度", () => {
  for (let rank = 0; rank <= 4; rank++) {
    const s = veteran();
    s.rank = rank;
    s.seed = 357;
    s.bag = s.bag.filter(
      (g) =>
        g.locked ||
        s.outfit.includes(g.id) ||
        s.racks.includes(g.id) ||
        s.presets.includes(g.id),
    );
    assert.equal(track(s, 30), rank === 2);
    track(s, 0);
    for (let i = 0; i < 200; i++) drop(s, true, 3);
    for (let j = 2; j <= 4; j++)
      assert.equal(
        s.collected.slice(30 + (j - 2) * 3, 33 + (j - 2) * 3).some(Boolean),
        rank === j,
      );
    restore(backup(s));
  }
});
import { loadout, setText } from "../../src/loot.ts";
test("十地套装区分持有者，失效部位不计套装", () => {
  const s = fresh();
  s.seed = 57;
  s.region = 1;
  s.bond[0] = 1;
  for (let i = 0; i < 200 && !s.collected.slice(0, 3).every(Boolean); i++)
    drop(s, true, 3);
  const ids = [0, 4, 9].map(
    (slot) => s.bag.find((g) => g.family === 5 && g.slot === slot).id,
  );
  for (const id of ids) assert.ok(manage(s, "don", id));
  assert.equal(loadout(s).sets[5], 3);
  const full = loadout(s).drain;
  manage(s, "don", ids[2], 1);
  assert.ok(loadout(s).drain <= full - 6);
  assert.equal(loadout(s, 1).sets[5], 1);
  s.mode = 1;
  s.bag.find((g) => g.id === ids[1]).durability = 0;
  assert.equal(loadout(s).sets[5], 1);
  assert.equal(
    new Set(Array.from({ length: 10 }, (_, i) => setText(i + 5))).size,
    10,
  );
});
import { exchange } from "../../src/loot.ts";
test("追踪残片只累计未入囊次数，满包拒绝兑换且不扣材料", () => {
  const s = fresh();
  s.seed = 41;
  track(s, 0);
  for (let j = 0; j < 72; j++) drop(s, true, 3);
  const got = s.bag.filter((g) => g.family === 5 && g.slot === 0);
  assert.ok(got.length > 0 && got.every((g) => g.locked));
  assert.equal(s.shards[0], 72 - got.length);
  const copy = backup(s);
  assert.ok(!exchange(s, 0));
  assert.equal(backup(s), copy);
  assert.ok(manage(s, "scrap", s.bag.find((g) => !g.locked).id));
  const n = s.shards[0];
  assert.ok(exchange(s, 0));
  assert.equal(s.shards[0], n - 12);
  const g = restore(backup(s)).bag.at(-1);
  assert.ok(g.locked && g.family === 5 && g.slot === 0);
});
test("洗炼可指定首条或中间词条，其余不变，失败不扣砂", () => {
  const s = fresh();
  s.seed = 44;
  track(s, 1);
  while (!s.collected.some(Boolean)) drop(s, true, 3);
  const g = s.bag.find((g) => g.family === 5);
  s.dust = 6;
  for (let j = 0; j < 2; j++) {
    const old = g.mods.slice();
    assert.ok(manage(s, "wash" + j, g.id));
    assert.notEqual(old[j], g.mods[j]);
    old[j] = g.mods[j];
    assert.deepEqual(old, g.mods);
    assert.ok(g.locked);
    restore(backup(s));
  }
  assert.equal(s.dust, 0);
  assert.ok(!manage(s, "wash0", g.id));
});
test("自动锁定只影响新入囊装备，满包替换与手动分解均受保护", () => {
  const s = fresh();
  s.seed = 733;
  s.region = 1;
  manage(s, "autoLock", 0);
  for (let i = 0; i < 60; i++) drop(s, true, 3);
  const g = s.bag.find((x) => x.family >= 5);
  assert.ok(g.locked);
  assert.ok(!manage(s, "scrap", g.id));
  manage(s, "autoLock", 0);
  for (let i = 0; i < 250; i++) drop(s, true, 3);
  assert.ok(restore(backup(s)).bag.find((x) => x.id === g.id)?.locked);
  assert.ok(manage(s, "lock", g.id) && manage(s, "scrap", g.id));
});
import { selectBlade } from "../../src/blades.ts";
test("武器幻化独立于装备，分解后继续使用，旧档补齐外观", () => {
  const s = fresh();
  s.seed = 34;
  assert.ok(!selectBlade(s, 1));
  while (!s.blades.some(Boolean)) drop(s, true, 3);
  const g = s.bag.find((g) => g.slot === 0);
  const old = { ...s };
  delete old.blades;
  delete old.blade;
  assert.ok(restore(backup(old)).blades[g.family]);
  assert.ok(selectBlade(s, g.family + 1));
  assert.ok(manage(s, "scrap", g.id));
  assert.equal(restore(backup(s)).blade, g.family + 1);
  assert.ok(selectBlade(s, 0));
});
import { refine, bind, pulse } from "../../src/treasures.ts";
test("四件首领法宝有首胜门槛、职业流派增益与首领封招", () => {
  const s = veteran();
  assert.ok(!refine(s, 8));
  s.conquests.fill(1);
  for (let i = 8; i < 12; i++) assert.ok(refine(s, i));
  assert.ok(bind(s, 2, 8));
  s.hp = 1;
  for (let j = 0; j < 3; j++) pulse(s, 2, 100);
  assert.equal(s.hp, 19);
  assert.ok(bind(s, 1, 9));
  s.ward = 20;
  pulse(s, 1, 100);
  assert.equal(pulse(s, 1, 100).damage, 10);
  assert.equal(s.ward, 6);
  assert.ok(bind(s, 0, 10));
  s.path = 6;
  pulse(s, 0, 100);
  pulse(s, 0, 100);
  assert.equal(pulse(s, 0, 100).area, 24);
  assert.ok(bind(s, 0, 11));
  s.wave = 3;
  for (let j = 0; j < 3; j++) pulse(s, 0, 100);
  assert.equal(pulse(s, 0, 100).damage, 36);
  assert.ok(s.sealNext);
});
test("追踪、图鉴、武器外观和法宝拒绝不完整或越界存档", () => {
  const s = veteran();
  for (const mutation of [
    { target: 1 },
    { autoLock: 4 },
    { collected: [1] },
    { shards: s.shards.map(() => -1) },
    { blade: 99 },
    { refined: s.refined.slice(0, 8) },
  ]) {
    assert.throws(() => restore(backup({ ...s, ...mutation })));
  }
  const legacy = {
    ...s,
    refined: s.refined.slice(0, 8),
    pulseCount: s.pulseCount.slice(0, 8),
  };
  const migrated = restore(backup(legacy));
  assert.deepEqual(migrated.refined.slice(0, 8), legacy.refined);
  assert.deepEqual(migrated.refined.slice(8), [0, 0, 0, 0]);
});
test("追踪切换地区后结束，限定保底与普通材料互不替代", () => {
  const s = veteran();
  s.rank = 2;
  assert.ok(track(s, 30));
  for (let i = 0; i < 60; i++) drop(s, true, 3);
  assert.ok(s.shards[30] >= 20);
  assert.ok(!exchange(s, 0));
  assert.ok(s.bag.some((g) => manage(s, "scrap", g.id)));
  const amount = s.shards[30];
  assert.ok(exchange(s, 30));
  assert.equal(s.shards[30], amount - 20);
  assert.ok(
    s.bag.at(-1).locked &&
      s.bag.at(-1).family === 15 &&
      s.bag.at(-1).grade === 4,
  );
  assert.ok(travel(s, s.stage));
  assert.equal(s.target, 0);
  restore(backup(s));
});
