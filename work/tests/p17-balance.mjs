import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { restore, backup, advance, limit } from "../../src/save.ts";
import { travel, tick } from "../../src/world.ts";
import { switchPath } from "../../src/paths.ts";
import { change, tiers } from "../../src/difficulty.ts";
import { setTrap, hatch, evolve, transmit } from "../../src/beasts.ts";
import { breed, deliver } from "../../src/nursery.ts";
import { ride, follow } from "../../src/riding.ts";
const base = restore(
  readFileSync(new URL("./party-save.json", import.meta.url), "utf8"),
);
base.paused = false;
assert.ok(setTrap(base, 5));
advance(base, base.time + 900000);
assert.ok(
  hatch(base, 5) && hatch(base, 7) && follow(base, 7) && evolve(base, 7),
);
assert.ok(breed(base, 5));
advance(base, base.time + 60000);
assert.ok(deliver(base) && transmit(base) && hatch(base, 7) && evolve(base, 7));
base.autoUnite = true;
base.directives.fill(1);
base.auto = false;
function start(rank, path, form) {
  const s = restore(backup(base));
  switchPath(s, path);
  assert.ok(rank ? change(s, rank, travel) : travel(s, 11));
  assert.ok(ride(s, form));
  return s;
}
for (const [rank, name] of tiers.entries()) {
  const wins = [0, 0, 0];
  for (let form = 0; form < 3; form++)
    for (let path = 1; path <= 8; path++) {
      const s = start(rank, path, form),
        offline = restore(backup(s));
      let done = false;
      for (let i = 1; i <= 5000; i++) {
        const event = tick(s);
        if (event?.type !== "finish" && event?.type !== "lose") continue;
        wins[form] += Number(event.type === "finish");
        advance(offline, offline.time + i * 100);
        s.time = offline.time;
        assert.deepEqual(s, offline);
        assert.deepEqual(restore(backup(s)), s);
        done = true;
        break;
      }
      assert.ok(done);
    }
  console.log(name, "步行、骑乘、御剑胜场（各八场）", wins);
}
for (const form of [1, 2]) {
  const s = start(3, 4, form),
    t = restore(backup(s));
  advance(s, s.time + limit);
  for (let i = 0; i < 8; i++) advance(t, t.time + limit / 8);
  assert.deepEqual(s, t);
  assert.deepEqual(restore(backup(s)), s);
  assert.ok(s.unionsCast > 0);
  console.log("8h OK", form, s.unionsCast);
}
