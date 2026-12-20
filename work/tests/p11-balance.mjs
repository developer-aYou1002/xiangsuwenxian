import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { restore, advance, backup } from "../../src/save.ts";
import { tick, travel } from "../../src/world.ts";
import { change, tiers } from "../../src/difficulty.ts";
import { switchPath, pathsInfo } from "../../src/paths.ts";
import { invest } from "../../src/branches.ts";
import { editOrder } from "../../src/orders.ts";
import { measure } from "../../src/drills.ts";

const raw = readFileSync(
  process.argv[2] ?? "work/tests/party-save.json",
  "utf8",
);
const results = [];
for (let id = 1; id <= 8; id++) {
  const base = restore(raw);
  switchPath(base, id);
  const bare = measure(base, 1)[0];
  const variants = [
    [3, 2, 0],
    [0, 3, 2],
    [2, 0, 3],
  ].map((row) => {
    const s = structuredClone(base);
    row.forEach((n, i) => {
      for (let j = 0; j < n; j++) assert.ok(invest(s, i));
    });
    return { s, single: measure(s, 1)[0], group: measure(s, 5)[0] };
  });
  const best = variants.sort((a, b) => b.single - a.single)[0];
  const outcome = {
    流派: pathsInfo[id][0],
    裸天赋: Math.round(bare / 60),
    单桩: Math.round(best.single / 60),
    五桩: Math.round(Math.max(...variants.map((v) => v.group)) / 60),
  };
  for (let i = 0; i < 5; i++) {
    const s = structuredClone(best.s);
    s.paused = false;
    s.formula = id;
    editOrder(s, "studyToggle", 0);
    if (s.rank !== i) assert.ok(change(s, i, travel));
    assert.ok(travel(s, 11));
    s.auto = false;
    const offline = restore(backup(s)),
      wins = s.clears,
      losses = s.deaths;
    for (let j = 0; j < 1800; j++) {
      tick(s);
      if (j % 100 === 0) restore(backup(s));
    }
    advance(offline, offline.time + 180000);
    s.time = offline.time;
    assert.deepEqual(offline, s);
    restore(backup(s));
    outcome[tiers[i]] = s.clears - wins + "/" + (s.deaths - losses);
  }
  results.push(outcome);
}
console.table(results);
