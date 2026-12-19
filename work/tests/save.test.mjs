import test from "node:test";
import assert from "node:assert/strict";
import { fresh, tick } from "../../src/world.ts";
import {
  key,
  limit,
  restore,
  advance,
  backup,
  openSave,
  persist,
} from "../../src/save.ts";
test("战斗各阶段可读档并继续，离线与在线结果一致", () => {
  const s = fresh(),
    a = structuredClone(s);
  for (let i = 0; i < 2000; i++) {
    tick(s);
    assert.deepEqual(restore(backup(s)), s);
  }
  advance(a, a.time + 200030);
  s.time += 200000;
  assert.deepEqual(a, s);
  assert.equal(advance(a, a.time + 30).kills, 0);
});
test("八小时上限、时钟回拨和暂停不重复发放", () => {
  const s = fresh(),
    a = structuredClone(s);
  advance(s, s.time + 2 * limit);
  advance(a, a.time + limit);
  assert.equal(a.kills, s.kills);
  assert.ok(s.kills > 0);
  assert.equal(advance(s, s.time).xp, 0);
  assert.equal(advance(s, s.time - 10).xp, 0);
  s.paused = true;
  assert.equal(advance(s, s.time + limit).xp, 0);
});
test("拒绝结构或数值无效的存档", () => {
  for (const data of [
    { gold: -1 },
    { stage: 1 },
    { level: 9 },
    { version: 0 },
    { worn: [3, 0, 0] },
    { auto: 0 },
    { skill: [] },
    { hp: 0 },
    { wave: 5 },
    { enemy: 999 },
  ]) {
    assert.throws(() => restore(backup({ ...fresh(), ...data })));
  }
  assert.throws(() => restore("{"));
});
test("坏档有备份可以回退，原始数据保留", () => {
  const m = new Map(),
    store = { getItem: (k) => m.get(k), setItem: (k, v) => m.set(k, v) };
  const s = openSave(store).state;
  persist(store, s);
  persist(store, { ...s, level: 1 });
  m.set(key, "bad");
  assert.deepEqual(openSave(store).state, s);
  assert.ok([...m.keys()].some((k) => k.includes("broken")));
});
