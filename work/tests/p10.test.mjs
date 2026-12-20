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
import { weaponStep } from "../../src/weaponArt.ts";
test("四种持握发力轨迹，十八把幻剑归位", () => {
  const s = fresh();
  assert.equal(
    new Set(
      [0, 1, 2, 3].map((i) => {
        s.worn[0] = i;
        return weaponStep(s, 12).advance;
      }),
    ).size,
    4,
  );
  for (let i = 1; i <= 18; i++) {
    s.blade = i;
    assert.ok(Math.abs(weaponStep(s, 16).advance) < 0.001);
  }
});
import { actionPose } from "../../src/allyArt.ts";
test("十二位道友各自发力，收招归位", () => {
  const moves = new Set();
  for (let id = 1; id <= 12; id++) {
    moves.add(JSON.stringify(actionPose(id, 2)));
    assert.ok(actionPose(id, 4).step < 0.01);
  }
  assert.equal(moves.size, 12);
});
import { bossStage } from "../../src/bossArt.ts";
test("出场、蓄力、封招和狂暴分别取实战状态", () => {
  const s = fresh();
  assert.ok(bossStage(s, 1).entry);
  assert.ok(bossStage(s, 12).charge);
  s.interrupted = true;
  assert.equal(bossStage(s, 12).charge, 0);
  s.round = 18;
  assert.ok(bossStage(s, 12).rage);
  s.enemy = 0;
  assert.ok(!bossStage(s, 12).rage);
});
import { dropStyle } from "../../src/dropArt.ts";
import { drop } from "../../src/loot.ts";
test("光柱严格匹配实际掉落，空掉落不显示", () => {
  const s = fresh();
  assert.equal(dropStyle(s, {}), undefined);
  const gear = drop(s, true, 3);
  assert.equal(dropStyle(s, { gear }).rank, s.bag[0].grade);
  assert.equal(dropStyle(s, { loot: "青藤杖" }).name, "青藤杖");
});
import { impact } from "../../src/impact.ts";
test("仅实际造成暴击伤害触发震屏", () => {
  assert.ok(impact({ type: "hit", critical: true, amount: 1 }).crit);
  for (const e of [
    { type: "hit", amount: 0 },
    { type: "hurt", amount: 35 },
  ])
    assert.ok(!impact({ ...e, critical: true }).crit);
});
import { layerX } from "../../src/depth.ts";
test("视差远慢近快，长时间移动循环边界在画面外", () => {
  assert.ok(layerX(800, 1200, 0.038) > layerX(800, 1200, 0.165));
  for (const t of [0, 1200, 28800000])
    assert.ok(layerX(80, t, 0.165) >= -110 && layerX(80, t, 0.165) < 1090);
});
import { battleReadout } from "../../src/mobile.ts";
test("竖屏实时战况按战斗模式显示资源", () => {
  const s = fresh();
  assert.match(battleReadout(s, 100), /内力/);
  s.venture = 2;
  s.fortMax = 300;
  s.fort = 77;
  assert.match(battleReadout(s, 100), /77 \/ 300/);
});
