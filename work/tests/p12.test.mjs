import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as w from "../../src/world.ts";
import { advance, restore, backup } from "../../src/save.ts";
import { manage, drop, loadout, score } from "../../src/loot.ts";
import { imbue, darkStrike, endure, siphon } from "../../src/umbral.ts";
const veteran = () =>
  restore(readFileSync("work/tests/party-save.json", "utf8"));
test("暗金消耗和实际佩戴，免死、追击、拒绝重复", () => {
  const s = veteran();
  for (let j = 0; j < 5; j++) drop(s, true, 7);
  assert.equal(s.blackOre, 5);
  const g = s.bag.find((g) => !g.dark);
  assert.ok(imbue(s, g, 6));
  assert.ok(!imbue(s, g, 1));
  manage(s, "don", g.id);
  assert.ok(loadout(s).dark.includes(6));
  assert.equal(endure(s, s.hp), s.hp - 1);
  assert.equal(s.flameTicks, 30);
  s.turn = 3;
  assert.equal(darkStrike(s, [1], 100, 100), 262);
  restore(backup(s));
});
import { socket, word, unseat } from "../../src/sockets.ts";
test("三孔顺序和拆石、装备加成、坏档保护", () => {
  const s = veteran(),
    g = s.bag[1];
  manage(s, "don", g.id);
  const before = loadout(s).atk;
  assert.ok(!socket(s, g, 4));
  for (let n = 4; n <= 6; n++) {
    assert.ok(socket(s, g, 0));
    assert.ok(socket(s, g, n));
  }
  assert.equal(word(g).title, "焚天");
  assert.equal(loadout(restore(backup(s))).atk, before + 12);
  assert.ok(!socket(s, g, 0));
  assert.ok(unseat(s, g, 1));
  assert.equal(loadout(s).atk, before);
  assert.ok(!unseat(s, g, 1));
  g.sockets[1] = 9;
  assert.throws(() => restore(backup(s)));
});
