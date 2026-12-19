import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { tiers, change } from "../../src/difficulty.ts";
import { backup, restore, advance, limit } from "../../src/save.ts";
import { travel, explore, tick, improve } from "../../src/world.ts";
import { lands } from "../../src/atlas.ts";
import { engrave } from "../../src/tribute.ts";
import { decide } from "../../src/secrets.ts";
import { manage } from "../../src/loot.ts";
import { configure } from "../../src/tactics.ts";
import { refine, bind } from "../../src/treasures.ts";
const source = readFileSync("work/tests/party-save.json", "utf8");
// 用原队在普通难度逐地驻留三分钟，收益只取自真实战斗。
function prepare() {
  const s = restore(source);
  s.auto = false;
  s.paused = false;
  s.array = 2;
  s.focusTwin = true;
  s.autoCast = true;
  s.fieldArt = 2;
  configure(s, "plan", 3);
  for (let i = 0; i < 10; i++) {
    assert.ok(explore(s, i));
    advance(s, s.time + 180000);
    for (let n = 0; n < 3; n++) assert.ok(engrave(s, i));
    assert.ok(decide(s, i, 2));
  }
  travel(s, s.stage);
  for (const [id, j] of [6, 1, 5, 0, 7].entries()) {
    manage(s, "recommend", 0, id);
    for (let k = 0; k < 5; k++) refine(s, j);
    bind(s, id, j);
  }
  for (let k = 0; k < 12; k++)
    for (let i = 0; i < 3; i++) improve(s, "skill", i);
  return backup(s);
}
for (const setup of [source, prepare()]) {
  // 使用同样的十分钟时限和词条种子。已探索的存档需逐地重新击败。

  for (let rank = 0; rank < 5; rank++) {
    const results = [],
      time = [];
    for (let seed = 1; seed <= 20; seed++) {
      const s = restore(setup);
      const cleared = s.conquests.slice();
      s.auto = true;
      s.paused = false;
      s.seed = seed;
      s.modSeed = seed * 17239;
      if (rank) assert.ok(change(s, rank, travel));
      assert.ok(explore(s, 0));
      const copy = structuredClone(s),
        initial = [s.stage, s.clears, s.unlocked, s.best.slice()];
      let n = 0;
      while (s.conquests[9] === cleared[9] && n < 6000) {
        tick(s);
        n++;
        if (seed === 1 && s.wave === 3 && s.phase === 16)
          assert.deepEqual(restore(backup(s)), s);
      }
      advance(copy, copy.time + n * 100);
      s.time = copy.time;
      assert.deepEqual(s, copy);
      assert.deepEqual([s.stage, s.clears, s.unlocked, s.best], initial);
      results.push(s.conquests.filter((v, i) => v > cleared[i]).length);
      if (s.conquests[9] > cleared[9]) time.push(n / 10);
      if (seed === 1) {
        advance(s, s.time + limit);
        assert.deepEqual(restore(backup(s)), s);
      }
    }
    if (!rank) assert.equal(time.length, 20);
    console.log(
      setup === source ? "原队" : "养成后",
      tiers[rank],
      "通关组数",
      time.length,
      "首通秒数区间",
      time.length ? [Math.min(...time), Math.max(...time)] : null,
      "各地平定组数",
      lands.map((_, i) => results.filter((n) => n > i).length).join(","),
    );
  }
}
