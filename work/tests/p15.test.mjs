import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { restore, backup, advance } from "../../src/save.ts";
import { enterGate, travel, fresh, tick, stats } from "../../src/world.ts";
const veteran = () =>
  restore(readFileSync("work/tests/party-save.json", "utf8"));
function clear(s, j) {
  assert.ok(enterGate(s, j));
  s.paused = false;
  for (let i = 0; i < 1200 && s.portal; i++) tick(s);
  assert.ok(s.passages[j], "未通关 " + j);
  restore(backup(s));
}
test("灵界关卡准入、撤退、首通与重刷不污染主线和秘境", () => {
  assert.ok(!enterGate(fresh(), 0));
  const s = veteran(),
    { ruins, clears } = s;
  assert.ok(!enterGate(s, 1));
  assert.ok(enterGate(s, 0));
  assert.equal(restore(backup(s)).portal, 1);
  travel(s, s.stage);
  assert.equal(s.essence, 0);
  for (let j = 0; j < 3; j++) clear(s, j);
  assert.equal(s.essence, 54);
  clear(s, 0);
  assert.equal(s.essence, 58);
  assert.equal(s.clears, clears);
  assert.equal(s.ruins, ruins);
  s.repeatGate = true;
  enterGate(s, 0);
  advance(s, s.time + 60000);
  assert.ok(s.passages[0] > 2);
  assert.equal(restore(backup(s)).portal, 1);
});
import { backlash, gates } from "../../src/beyond.ts";
test("四界路线与界主反击、打断和禁疗", () => {
  const s = veteran();
  assert.equal(gates.length, 12);
  for (let j = 0; j < 9; j++) clear(s, j);
  assert.ok(!enterGate(s, 11));
  assert.ok(enterGate(s, 9));
  s.wave = 3;
  s.round = 3;
  s.enemy = 50;
  s.path = 0;
  s.poison = 0;
  s.interrupted = false;
  assert.equal(backlash(s, 10, 100), 14);
  assert.equal(s.enemy, 53);
  s.poison = 1;
  backlash(s, 10, 100);
  assert.equal(s.enemy, 53);
  s.portal = 1;
  backlash(s, 10, 100);
  assert.equal(s.ward, 4);
  s.portal = 4;
  s.inner = 35;
  backlash(s, 10, 100);
  assert.equal(s.inner, 15);
  s.interrupted = true;
  backlash(s, 10, 100);
  assert.equal(s.inner, 15);
});
