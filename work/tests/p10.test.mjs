import { test } from "node:test";
import assert from "node:assert/strict";
import { fresh } from "../../src/world.ts";
import { poseTime, stride, frameAt } from "../../src/motion.ts";
test("八步行走和主角出手跟随独立攻速", () => {
  const s = fresh();
  assert.equal(poseTime(s, 0), 0);
  assert.ok(stride(2, 0).lift > 0);
  s.lastSwing = s.elapsedTicks = 33;
  s.phase = 8;
  assert.equal(poseTime(s, 0), 12);
  s.elapsedTicks += 5;
  s.swing = 2;
  assert.equal(poseTime(s, 0), 10);
  assert.equal(frameAt(500, [160, 110, 170, 60, 90]), 4);
});
