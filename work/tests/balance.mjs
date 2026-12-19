import * as w from "../../src/world.ts";
import { manage } from "../../src/loot.ts";
import { switchPath } from "../../src/paths.ts";
for (let i = -1; i <= 8; i++) {
  const results = [];
  for (let seed = 1; seed <= 20; seed++) {
    const s = w.fresh();
    s.seed = seed;
    switchPath(s, i);
    let n = 0;
    for (; n < 72000 && !s.clears; n++) {
      const e = w.tick(s);
      if (!e) continue;
      w.breakthrough(s);
      for (let k = 0; k < 3; k++) {
        w.equip(s, k, s.found[k]);
        w.improve(s, "skill", k);
        w.improve(s, "forge", k);
      }
      if (i >= 0 && e.gear) {
        const g = s.bag.find((g) => g.id === s.serial);
        const worn = s.bag.find((x) => x.id === s.outfit[g.slot]);
        if (!worn || g.grade > worn.grade) manage(s, "don", g.id);
      }
    }
    results.push(n / 10);
  }
  results.sort((a, b) => a - b);
  console.log(i, results[0], (results[9] + results[10]) / 2, results.at(-1));
}
