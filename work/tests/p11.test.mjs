import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as w from "../../src/world.ts";
import { advance, backup, restore } from "../../src/save.ts";
import { develop, routes } from "../../src/branches.ts";
const veteran = () =>
  restore(readFileSync("work/tests/party-save.json", "utf8"));
test("每条天赋有独立可触发效果", () => {
  assert.equal(routes.length, 24);
  for (let i = 0; i < 24; i++) {
    const s = veteran();
    s.path = 1 + Math.floor(i / 3);
    s.nodes[i] = 1;
    s.hp = 20;
    s.inner = 0;
    s.spirit = 1;
    s.pet = 4;
    s.rebound = 5;
    s.poison = 2;
    s.barrier = 0;
    assert.ok(
      [3, 4].some((n) => {
        s.charges = n;
        const r = develop(s, 100, true, 100);
        return (
          r.hit ||
          r.area ||
          s.hp !== 20 ||
          s.barrier ||
          s.poison !== 2 ||
          s.inner
        );
      }),
      routes[i][0],
    );
  }
});
