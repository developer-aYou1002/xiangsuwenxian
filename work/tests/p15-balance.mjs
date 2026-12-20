import { advanceAlly } from "../../src/followers.ts";
import { party } from "../../src/journey.ts";
import { switchPath } from "../../src/paths.ts";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { restore, advance, backup, limit } from "../../src/save.ts";
import { enterGate, stats, travel } from "../../src/world.ts";
import { study, lawsPage } from "../../src/laws.ts";
import { confer } from "../../src/mandate.ts";
import { castRelic, divinePage } from "../../src/divine.ts";
import { workshop } from "../../src/wardrobe.ts";
import { build } from "../../src/manor.ts";
const s = restore(
  readFileSync(process.argv[2] ?? "work/tests/party-save.json", "utf8"),
);
s.paused = false;
function fight(j, palace = false) {
  for (const g of s.bag) if (g.durability <= 20) workshop(s, "repair", g.id, 0);
  assert.ok(enterGate(s, j, palace));
  const wins = palace ? s.thrones[s.palace - 1] : s.passages[j];
  let n = 0;
  while (s.portal && n < 180) {
    advance(s, s.time + 1000);
    restore(backup(s));
    n++;
  }
  console.log(
    j,
    palace ? "宫" : "界",
    n,
    "秒",
    s.essence,
    s.heartstones,
    stats(s).atk,
    stats(s).def,
    s.deaths,
  );
  assert.equal(palace ? s.thrones[Math.floor(j / 3)] : s.passages[j], wins + 1);
}
for (let i = 0; i < 4; i++) {
  for (let j = i * 3; j < i * 3 + 3; j++) {
    fight(j);
    if (j === i * 3) assert.ok(study(s, i));
  }
  assert.ok(confer(s));
  fight(3 * i + 2, true);
  assert.ok(castRelic(s, i));
  castRelic(s, i);
  if (i === 0) {
    assert.ok(build(s, 0));
    study(s, 0);
  }
  if (i === 1) {
    divinePage(s, "crossDivineWear", 1);
    while (study(s, 1)) {}
    lawsPage(s, "crossLawUse", 1);
  }
  if (i === 2) {
    switchPath(s, 5);
    for (let k = 0; k < 4; k++) {
      while (advanceAlly(s, k)) {}
      while (party(s, "invite", k)) {}
      while (party(s, "gift", k)) {}
    }
  }
}
assert.equal(s.office, 4);
s.repeatGate = true;
assert.ok(enterGate(s, 0));
const t = restore(backup(s));
advance(s, s.time + limit);
for (let i = 0; i < 8; i++) advance(t, t.time + limit / 8);
assert.deepEqual(t, s);
restore(backup(s));
assert.equal(s.stockpile[0], 480);
travel(s, s.stage);
console.log("8h OK", s.passages[0]);
