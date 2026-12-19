import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as w from "../../src/world.ts";
import { backup, restore, advance } from "../../src/save.ts";
const old = () => ({
  ...restore(readFileSync("work/tests/party-save.json", "utf8")),
  paused: false,
});
test("十地独立逐地解锁、重游与返程，旧档离线不改主线", () => {
  const s = old(),
    before = [s.stage, s.unlocked, s.clears];
  assert.ok(!w.explore(s, 1));
  assert.ok(w.explore(s, 0));
  s.auto = true;
  assert.ok(!w.challenge(s, 1));
  const off = structuredClone(s);
  let n = 0;
  for (; n < 72000 && !s.conquests[9]; n++) {
    const e = w.tick(s);
    if (e?.type === "win") restore(backup(s));
  }
  assert.ok(s.conquests.every(Boolean));
  assert.equal(s.region, 10);
  advance(off, off.time + n * 100);
  s.time = off.time;
  assert.deepEqual(s, off);
  assert.ok(w.explore(s, 0));
  s.auto = false;
  advance(s, s.time + 30000);
  assert.ok(s.conquests[0] > 1);
  assert.equal(s.region, 1);
  w.travel(s, s.stage);
  assert.equal(s.region, 0);
  assert.deepEqual([s.stage, s.unlocked, s.clears], before);
  s.conquests[2] = 0;
  assert.throws(() => restore(backup(s)));
});
import { engrave } from "../../src/tribute.ts";
test("十地特产互不串流，地印扣料、封顶并持久加成", () => {
  const s = old();
  w.explore(s, 0);
  s.auto = true;
  for (let i = 0; i < 36000 && !s.conquests[9]; i++) w.tick(s);
  assert.deepEqual(s.goods, Array(10).fill(4));
  const before = w.stats(s);
  for (let i = 0; i < 10; i++) {
    assert.ok(engrave(s, i));
    assert.ok(!engrave(s, i));
  }
  for (const k of ["hp", "atk", "def", "crit"])
    assert.ok(w.stats(s)[k] > before[k]);
  assert.deepEqual(restore(backup(s)), s);
  s.auto = false;
  advance(s, s.time + 300000);
  assert.ok(engrave(s, 9));
  assert.ok(engrave(s, 9));
  assert.ok(!engrave(s, 9));
});
import { decide, omen, weaken } from "../../src/secrets.ts";
test("十个隐藏事件按讨伐次数和地印解锁，分支互斥且收益落地", () => {
  const s = old();
  s.auto = false;
  for (let i = 0; i < 10; i++) {
    assert.ok(w.explore(s, i));
    assert.ok(!decide(s, i, 1));
    for (let t = 0; t < 36000 && s.conquests[i] < 3; t++) w.tick(s);
    assert.equal(omen(s, i), i % 2 === 0);
    engrave(s, i);
    const other = structuredClone(s),
      n = s.goods[i];
    assert.ok(decide(s, i, 1));
    assert.ok(!decide(s, i, 2));
    assert.ok(decide(other, i, 2));
    for (let t = 0; t < 36000 && s.conquests[i] < 4; t++) {
      w.tick(s);
      w.tick(other);
      if (other.wave === 3) assert.equal(weaken(other, 100), 85);
    }
    assert.equal(s.goods[i], n + 3 + 5);
    restore(backup(s));
  }
});
import { talk, due } from "../../src/errands.ts";
test("十位 NPC 只统计接取后的当地目标，交付扣料且不可重复", () => {
  const s = old();
  s.auto = false;
  for (let i = 0; i < 10; i++) {
    assert.ok(w.explore(s, i));
    assert.ok(talk(s, i, false));
    assert.ok(!talk(s, i, true));
    advance(s, s.time + 300000);
    assert.ok(due(s, i));
    const gold = s.gold,
      dust = s.dust,
      n = s.goods[i];
    assert.ok(talk(s, i, true));
    assert.ok(!talk(s, i, true));
    assert.ok(!talk(s, i, false));
    assert.equal(s.gold - gold, 180 * (i + 1));
    assert.equal(s.dust - dust, 10 + i * 2);
    assert.equal(n - s.goods[i], i % 3 === 2 ? 3 : 0);
    restore(backup(s));
  }
});
import { lordHit, foretold } from "../../src/landlords.ts";
test("十位首领的预警、独有招式和打断", () => {
  const foe = { hp: 1000, atk: 100 };
  for (let i = 1; i <= 10; i++) {
    const s = Object.assign(old(), {
      region: i,
      phase: 7,
      wave: 3,
      round: 1,
      inner: 50,
      enemy: 500,
      flank: [8, 8, 0, 0],
      swing: 0,
      ward: 0,
      path: 0,
      casting: false,
      interrupted: true,
      poison: 0,
      blockHeal: 0,
    });
    assert.equal(lordHit(s, 100, foe), 100);
    s.interrupted = false;
    assert.ok(foretold(s));
    const damage = lordHit(s, 100, foe);
    assert.equal(
      damage,
      [100, 100, 145, 135, 100, 160, 100, 140, 100, 155][i - 1],
    );
    assert.equal(s.ward, [0, 50, 0, 0, 0, 0, 0, 0, 0, 70, 40][i]);
    assert.equal(s.inner, i === 2 ? 30 : i === 9 ? 20 : 50);
    assert.equal(s.swing, i === 7 ? 6 : 0);
    assert.equal(s.enemy, i === 5 ? 550 : 500);
    s.round = 2;
    assert.ok(!foretold(s));
  }
});
