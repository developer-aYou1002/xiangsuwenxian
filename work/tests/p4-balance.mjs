import assert from "node:assert/strict";
import * as w from "../../src/world.ts";
import { parry } from "../../src/ordeal.ts";
import { restore, backup, advance, limit } from "../../src/save.ts";
import { rank } from "../../src/realms.ts";
import { manage } from "../../src/loot.ts";
// 从零开局，三种操作方式按相同顺序强化。只在决策时枚举背包。
for (const style of ["基础单人", "灵装挂机", "灵装手动"]) {
  const times = [],
    failures = [];
  for (let seed = 1; seed <= 20; seed++) {
    const s = w.fresh();
    s.seed = seed;
    let attempts = 0,
      steps = 0,
      last = 0;
    for (; steps < 72000 && s.level !== 8; steps++) {
      if (s.trial && style === "灵装手动") parry(s);
      const e = w.tick(s);
      if (rank(s) !== last) {
        assert.equal(rank(s), ++last);
        restore(backup(s));
      }
      if (!e) continue;
      if (w.breakthrough(s) && s.trial) {
        attempts++;
        restore(backup(s));
      }
      for (let k = 0; k < 3; k++) {
        w.equip(s, k, s.found[k]);
        w.improve(s, "skill", k);
        w.improve(s, "forge", k);
      }
      if (style !== "基础单人" && e.gear) {
        const item = s.bag.find((g) => g.id === s.serial);
        if (!item) continue;
        const old = s.bag.find((g) => g.id === s.outfit[item.slot]);
        if (!old || item.grade > old.grade) manage(s, "don", item.id);
      }
    }
    assert.equal(s.level, 8);
    assert.equal(s.victories, 7);
    times.push(steps / 10);
    failures.push(attempts - 7);
    if (seed === 1) {
      advance(s, s.time + limit);
      assert.deepEqual(restore(backup(s)), s);
    }
  }
  times.sort((a, b) => a - b);
  console.log(
    style,
    "20 档飞升，秒数 最短 / 中位 / 最长",
    times[0],
    (times[9] + times[10]) / 2,
    times.at(-1),
    "累计失败",
    failures.reduce((a, b) => a + b),
  );
}
import { readFileSync } from "node:fs";
import { change, tiers } from "../../src/difficulty.ts";
import { prepareRite } from "../../src/rites.ts";
const source = readFileSync("work/tests/party-save.json", "utf8");
for (let i = 0; i < 5; i++) {
  const wins = [];
  for (let tactic = 0; tactic < 3; tactic++) {
    const s = restore(source);
    s.paused = false;
    if (i) assert.ok(change(s, i, w.travel));
    if (tactic) {
      for (const j of [0, 1, 4]) assert.ok(prepareRite(s, j));
    }
    assert.ok(w.breakthrough(s, true));
    while (s.trial) {
      if (tactic === 2) parry(s);
      w.tick(s);
    }
    wins.push(s.victories);
  }
  console.log(tiers[i], "重温 裸备/丹阵护法/加手动", wins);
}
