import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { restore, backup, advance } from "../../src/save.ts";
import { tick, fresh } from "../../src/world.ts";
import { schedule, weekOf, realmAt, weekLabel } from "../../src/season.ts";
const monday = Date.parse("2026-12-21T00:00:00+08:00");
function veteran() {
  const s = restore(readFileSync("work/tests/party-save.json", "utf8"));
  s.paused = false;
  s.time = monday - 1;
  return s;
}
test("北京时间跨周、跨年、四境轮换与日历回拨保护", () => {
  const s = veteran(),
    w = weekOf(s);
  assert.match(schedule(s), /2026-12-14 至 2026-12-20/);
  s.time++;
  assert.equal(weekOf(s), w + 1);
  assert.equal(weekLabel(w + 2), "2026-12-28 至 2027-01-03");
  assert.equal(new Set([0, 1, 2, 3].map((k) => realmAt(w + k))).size, 4);
  s.calendar = Math.floor((monday + 28800000) / 86400000);
  s.time -= 86400000;
  assert.equal(weekOf(s), w + 1);
});
