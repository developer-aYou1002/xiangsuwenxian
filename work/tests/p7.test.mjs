import { test } from "node:test";
import assert from "node:assert/strict";
import { fresh, tick } from "../../src/world.ts";
import { restore, backup } from "../../src/save.ts";
import { drop, manage } from "../../src/loot.ts";
import { catalog } from "../../src/catalog.ts";
test("十地首领专属灵装按入囊点亮，分解后读档仍保留", () => {
  const s = fresh();
  s.seed = 42;
  s.region = 1;
  for (let j = 0; j < 250 && !s.collected.slice(0, 3).every(Boolean); j++) {
    drop(s, true, 3);
    const g = s.bag[0];
    assert.ok(manage(s, "scrap", g.id));
  }
  assert.equal(
    s.collected.reduce((a, b) => a + b),
    3,
  );
  assert.match(catalog(restore(backup(s))), /篁影剑.*已集/);
});
