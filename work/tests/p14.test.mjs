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
