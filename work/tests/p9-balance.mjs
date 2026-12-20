import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { backup, restore, advance } from "../../src/save.ts";
import { tiers, change } from "../../src/difficulty.ts";
import { moonGate, travel, tick } from "../../src/world.ts";
import { switchPath, pathsInfo } from "../../src/paths.ts";
import { skyName } from "../../src/climate.ts";

const raw = readFileSync(
  process.argv[2] ?? "work/tests/party-save.json",
  "utf8",
);
const results = [];
for (const [rank, name] of tiers.entries()) {
  for (const path of [0, 4, 7]) {
    const s = restore(raw);
    s.paused = false;
    if (s.rank !== rank) assert.ok(change(s, rank, travel));
    if (s.path !== path) assert.ok(switchPath(s, path));
    advance(s, s.time + (5400 - (s.elapsedTicks % 3600)) * 100);
    const wins = s.moonWins,
      sky = skyName(s);
    assert.ok(moonGate(s));
    const offline = restore(backup(s));
    let n = 0;
    while (s.nightRun && n < 1800) {
      tick(s);
      n++;
      if (n % 10 === 0) restore(backup(s));
    }
    assert.ok(!s.nightRun);
    advance(offline, offline.time + n * 100);
    s.time = offline.time;
    assert.deepEqual(offline, s);
    restore(backup(s));
    results.push({
      难度: name,
      流派: pathsInfo[path][0],
      天气: sky,
      战果: s.moonWins > wins ? "胜" : "负",
      秒: n / 10,
    });
  }
}
console.table(results);
