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
import { points, invest, wash } from "../../src/branches.ts";
test("天赋独立、进度授点、封顶、洗点和非法存档", () => {
  const s = w.fresh();
  s.path = 1;
  assert.ok(invest(s, 0));
  assert.ok(!invest(s, 1));
  s.gold = 0;
  assert.ok(!wash(s));
  s.path = 2;
  assert.ok(invest(s, 0));
  s.gold = 100;
  assert.ok(wash(s));
  assert.equal(s.gold, 0);
  assert.equal(restore(backup(s)).nodes[0], 1);
  s.nodes[1] = 1;
  assert.throws(() => restore(backup(s)));
  const t = veteran();
  assert.equal(points(t), 5);
  t.path = 3;
  for (let i = 0; i < 3; i++) assert.ok(invest(t, 2));
  assert.ok(!invest(t, 2));
});
import { prime, fuse } from "../../src/infusion.ts";
test("元素附着、持续、冷却及清场", () => {
  for (let k = 1; k <= 8; k++) {
    const s = w.fresh();
    s.formula = k;
    s.hp = 50;
    prime(s);
    s.elapsedTicks = 41;
    fuse(s, 100, 100);
    assert.equal(s.bursts, 0);
    const r = fuse(s, 100, 100);
    assert.equal(s.bursts, 1);
    assert.ok(r.area || r.hit || s.sealNext || s.hp > 50);
    fuse(s, 100, 100);
    assert.equal(s.bursts, 1);
    w.spawn(s);
    assert.equal(s.reacted, 0);
    restore(backup(s));
  }
});
