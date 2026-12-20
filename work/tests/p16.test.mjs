import test from "node:test";
import assert from "node:assert/strict";
import { fresh } from "../../src/world.ts";
import { restore, backup } from "../../src/save.ts";
import { manageGuild as act, hallPanel } from "../../src/guild.ts";
import { standings } from "../../src/council.ts";
function founded() {
  const s = fresh();
  s.unlocked = 1;
  s.gold = 10000;
  assert.ok(act(s, "found", 0, "山海宗"));
  return s;
}
test("立宗后开放战堂，势力随建设与修行变化", () => {
  const s = founded();
  assert.ok(act(s, "facility", 3));
  assert.match(hallPanel(s), /山海宗（本宗）/);
  const rank = () => standings(s).findIndex((h) => !h.id);
  assert.equal(rank(), 4);
  s.renown = 40;
  act(s, "expand", 0);
  assert.ok(rank() < 4);
  const before = standings(s)[0].power;
  s.elapsedTicks += 1800;
  assert.equal(standings(restore(backup(s)))[0].power, before + 1);
});
