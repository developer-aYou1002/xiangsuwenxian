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
import { setOut, options, takeRoad, expedition } from "../../src/expedition.ts";
import { finish } from "../../src/surge.ts";
function wave(s, path = 0) {
  assert.ok(takeRoad(s, options(s)[path]));
  for (let i = 0; i < 1000 && s.venture && !s.fork; i++) tick(s);
  assert.ok(!s.venture || s.fork);
}
test("远征锁定周次，分支不随读档改变，跨周首通不重复", () => {
  const s = veteran(),
    seed = s.seed,
    jade = s.jade;
  assert.ok(!setOut(fresh()) && setOut(s) && !setOut(s));
  assert.ok(!takeRoad(s, 9));
  assert.deepEqual(options(restore(backup(s))), options(s));
  const start = s.runWeek;
  s.time = monday + 1000;
  for (let run = 0; run < 3; run++) {
    if (run) assert.ok(setOut(s));
    for (let i = 0; i < 5; i++) wave(s);
    assert.equal(s.outcome, 1);
    assert.equal(s.wonWeek, start + Number(run > 0));
    assert.equal(s.jade, jade + (run ? 10 : 5));
    assert.equal(s.seed, seed);
    restore(backup(s));
  }
});
test("周常整组旧档迁移、非法分支拒绝、撤离清理", () => {
  const s = veteran();
  for (const k of Object.keys(expedition())) delete s[k];
  const t = restore(backup(s));
  assert.equal(t.departures, 0);
  setOut(t);
  t.routeSteps[1] = 2;
  assert.throws(() => restore(backup(t)));
  t.routeSteps[1] = 0;
  takeRoad(t, options(t)[1]);
  restore(backup(t));
  finish(t, 3);
  assert.equal(restore(backup(t)).routeSeed, 0);
});
