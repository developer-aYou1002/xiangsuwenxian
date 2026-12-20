import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { restore, backup, advance, limit } from "../../src/save.ts";
import { tick, travel } from "../../src/world.ts";
import { change, tiers } from "../../src/difficulty.ts";
import { setOut, takeRoad, options } from "../../src/expedition.ts";
import { usePack } from "../../src/provisions.ts";
import { decree } from "../../src/season.ts";
const source = readFileSync("work/tests/party-save.json", "utf8");
function start(rank, realm) {
  const s = restore(source);
  s.paused = false;
  if (rank) assert.ok(change(s, rank, travel));
  s.time = Date.parse("2026-12-14T12:00:00+08:00") + realm * 604800000;
  assert.ok(setOut(s));
  assert.equal(decree(s), realm);
  return s;
}
for (const [rank, label] of tiers.entries()) {
  const wins = [0, 0],
    gates = [0, 0];
  for (let realm = 0; realm < 4; realm++)
    for (const risk of [0, 1]) {
      const s = start(rank, realm);
      let n = 0;
      while (s.venture) {
        if (s.fort < s.fortMax * 0.75) usePack(s, 0);
        if (s.injuries.some(Boolean)) usePack(s, 1);
        assert.ok(takeRoad(s, options(s)[risk]));
        const offline = restore(backup(s));
        let time = 0;
        while (s.venture && !s.fork && time < 1000) {
          tick(s);
          time++;
        }
        assert.ok(time < 1000);
        assert.ok(++n <= 5);
        advance(offline, offline.time + 100 * time);
        s.time = offline.time;
        assert.deepEqual(s, offline);
        assert.deepEqual(restore(backup(s)), s);
      }
      wins[risk] += Number(s.outcome === 1);
      gates[risk] += s.runLog[2];
    }
  console.log(label, "稳路/险路 胜局", wins, "过关数", gates);
}
const s = start(0, 0);
assert.ok(takeRoad(s, options(s)[1]));
const parts = restore(backup(s));
advance(s, s.time + limit);
for (let n = 0; n < 8; n++) advance(parts, parts.time + limit / 8);
assert.deepEqual(s, parts);
assert.equal(s.fork, 1);
assert.equal(s.crossed, 1);
console.log("8h OK");
