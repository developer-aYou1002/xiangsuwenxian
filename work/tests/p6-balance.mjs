import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { restore, backup, advance } from "../../src/save.ts";
import { tick, travel } from "../../src/world.ts";
import { change, tiers } from "../../src/difficulty.ts";
import { surge } from "../../src/surge.ts";
import { front } from "../../src/fronts.ts";
import { depart, chooseNode } from "../../src/labyrinth.ts";
import { manageGuild } from "../../src/guild.ts";
const source = readFileSync("work/tests/party-save.json", "utf8");
function battle(s) {
  const offline = restore(backup(s));
  let ticks = 0;
  while (s.venture && !s.fork && ticks < 6000) {
    tick(s);
    ticks++;
    if (ticks % 30 === 0) restore(backup(s));
  }
  assert.ok(ticks < 6000);
  advance(offline, offline.time + 100 * ticks);
  s.time = offline.time;
  assert.deepEqual(s, offline);
  restore(backup(s));
}
function attempt(rank, k) {
  const s = restore(source);
  s.paused = false;
  if (rank) assert.ok(change(s, rank, travel));
  if (k === 1) assert.ok(surge(s, 50));
  else if (k === 7) {
    for (const a of [
      "found",
      "recruit",
      "recruit",
      "buildWard",
      "stance",
      "guardHill",
    ])
      assert.ok(manageGuild(s, a, a === "stance" ? 2 : 0, "试炼宗"), a);
  } else if (k === 6) {
    assert.ok(depart(s));
    const waiting = restore(backup(s));
    advance(waiting, waiting.time + 28800000);
    assert.equal(restore(backup(waiting)).fork, 1);
    for (const node of [2, 3, 1]) {
      assert.ok(chooseNode(s, "node", node));
      if (node === 1) assert.ok(chooseNode(s, "barter", 1));
      assert.ok(chooseNode(s, "boon", 0));
      battle(s);
      if (!s.venture) break;
    }
  } else assert.ok(front(s, k));
  if (k !== 6) battle(s);
  assert.equal(s.lastQuest, k);
  return k === 2 ? s.endlessBest : s.outcome === 1 ? "胜" : "败";
}
for (const [rank, name] of tiers.entries())
  console.log(name, ...[1, 2, 3, 4, 5, 6, 7].map((k) => attempt(rank, k)));
