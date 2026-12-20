import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { restore, advance, backup } from "../../src/save.ts";
import {
  fly,
  here,
  sign,
  season,
  flying,
  journeyPage,
} from "../../src/roam.ts";
const veteran = () =>
  restore(readFileSync("work/tests/party-save.json", "utf8"));
test("御剑遵循解锁、暂停与离线，地图轮换", () => {
  const s = veteran();
  assert.ok(!fly(s, 1));
  s.conquests[0] = 1;
  assert.ok(fly(s, 1));
  assert.ok(!fly(s, 0));
  advance(s, s.time + 4000);
  assert.ok(flying(s));
  s.paused = false;
  advance(s, s.time + 3000);
  assert.ok(here(restore(backup(s)), 1));
  advance(s, s.time + 87000);
  assert.equal(sign(s, 1), 2);
  s.landing = 9;
  assert.throws(() => restore(backup(s)));
});
import { enlist, breathe } from "../../src/frontier.ts";
import { danger } from "../../src/world.ts";
test("兽潮接战、离线结算、同轮不可重领，复苏修为翻倍", () => {
  const s = veteran();
  assert.ok(enlist(s, 0));
  assert.equal(s.groupSize, 5);
  restore(backup(s));
  s.paused = false;
  advance(s, s.time + 40000);
  assert.equal(s.kings, 1);
  assert.ok(!enlist(s, 0));
  advance(s, s.time + 50000);
  const t = structuredClone(s),
    xp = s.xp;
  assert.ok(breathe(s, 0));
  assert.ok(!breathe(s, 0));
  advance(s, s.time + 10000);
  advance(t, t.time + 10000);
  assert.ok(t.xp > xp);
  assert.equal(s.xp - xp, 2 * (t.xp - xp));
  restore(backup(s));
});
