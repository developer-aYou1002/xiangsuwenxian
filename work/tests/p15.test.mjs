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
