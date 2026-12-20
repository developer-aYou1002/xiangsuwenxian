import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { restore, backup, advance, limit } from "../../src/save.ts";
import { travel, tick } from "../../src/world.ts";
import { switchPath } from "../../src/paths.ts";
import { change, tiers } from "../../src/difficulty.ts";
const base = restore(
  readFileSync(new URL("./party-save.json", import.meta.url), "utf8"),
);
function start(rank, automatic, path) {
  const s = structuredClone(base);
  s.paused = false;
  s.auto = false;
  s.directives.fill(Number(automatic));
  switchPath(s, path);
  assert.ok(rank ? change(s, rank, travel) : travel(s, 11));
  return s;
}
for (const [rank, label] of tiers.entries()) {
  for (const automatic of [false, true]) {
    const results = [];
    for (let path = 1; path <= 8; path++) {
      const s = start(rank, automatic, path),
        offline = restore(backup(s));
      for (let n = 1; n <= 5000; n++) {
        const event = tick(s);
        if (event?.type === "finish" || event?.type === "lose") {
          results.push(event.type === "finish" ? n : -n);
          advance(offline, offline.time + n * 100);
          s.time = offline.time;
          assert.deepEqual(offline, s);
          restore(backup(s));
          break;
        }
      }
    }
    assert.equal(results.length, 8);
    console.log(
      label,
      automatic ? "开" : "关",
      results.filter((n) => n > 0).length + "/8",
      results.join(" "),
    );
  }
}
const s = start(3, true, 4),
  b = restore(backup(s));
const t = performance.now();
advance(s, s.time + limit);
console.log(
  "8h",
  Math.round(performance.now() - t),
  "ms",
  s.clears - base.clears,
  "通关",
  s.deaths - base.deaths,
  "败退",
);
for (let i = 0; i < 8; i++) advance(b, b.time + limit / 8);
assert.deepEqual(b, s);
assert.deepEqual(restore(backup(s)), s);
console.log("8h 一致");
