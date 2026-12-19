import { test } from "node:test";
import assert from "node:assert/strict";
import * as w from "../../src/world.ts";
import { restore, backup } from "../../src/save.ts";
import { ladder, title, rank } from "../../src/realms.ts";
test("逐阶修为、余量与跨版本境界恢复", () => {
  const s = w.fresh();
  s.unlocked = 11;
  s.jade = 28;
  s.forge.fill(12);
  s.skill.fill(12);
  for (const row of ladder.slice(0, -1)) {
    row.forEach((name, i) => {
      s.xp = Math.ceil((i * w.need(s)) / row.length);
      assert.equal(title(s), name);
      assert.ok(!w.breakthrough(s));
    });
    const old = rank(s);
    s.xp = w.need(s) + 1;
    assert.ok(w.breakthrough(s));
    for (let j = 0; j < 1000 && rank(s) === old; j++) {
      if (!s.trial) w.breakthrough(s);
      w.tick(s);
    }
    assert.equal(rank(restore(backup(s))), old + 1);
    assert.equal(s.xp, 1);
  }
  assert.equal(s.jade, 0);
  assert.equal(title(s), "飞升");
  delete s.late;
  assert.equal(title(restore(backup(s))), "飞升");
  s.late = 1;
  assert.throws(() => restore(backup(s)));
});
import { prepareRite, support } from "../../src/rites.ts";
test("备战扣料、切阵、派遣与护法", () => {
  const s = w.fresh();
  s.level = 5;
  s.xp = 2000;
  s.unlocked = 6;
  assert.ok(!w.breakthrough(s));
  assert.ok(!prepareRite(s, 0));
  s.herbs = 3;
  s.ore = 2;
  s.bond[0] = 1;
  for (const i of [0, 1, 2, 4]) assert.ok(prepareRite(s, i));
  assert.equal(s.ore + s.herbs, 0);
  assert.deepEqual(support(s), { attack: 6, life: 51, aid: 6 });
  s.jobs[0] = 1;
  assert.equal(support(s).aid, 0);
  assert.ok(!prepareRite(s, 4));
});
import { parry } from "../../src/ordeal.ts";
test("心魔重击可反制，失败保留全部修为与丹阵，定力助重试", () => {
  const s = w.fresh();
  Object.assign(s, {
    level: 7,
    late: 4,
    jade: 7,
    xp: 3600,
    unlocked: 11,
    pill: true,
    sigil: 2,
  });
  assert.ok(w.breakthrough(s));
  assert.ok(!w.breakthrough(s));
  const power = s.power;
  for (let i = 0; i < 20; i++) w.tick(s);
  const hp = s.vital;
  assert.ok(parry(s));
  assert.ok(!parry(s));
  for (let i = 0; i < 10; i++) w.tick(s);
  assert.equal(s.vital, hp);
  while (s.trial) w.tick(s);
  assert.equal(s.resolve, 1);
  assert.deepEqual([s.jade, s.xp, s.pill, s.sigil], [7, 3600, true, 2]);
  w.breakthrough(s);
  assert.ok(s.power > power);
});
import { advance } from "../../src/save.ts";
test("天雷每步可恢复，手动御雷减伤，暂停冻结与离线同算", () => {
  const s = w.fresh();
  Object.assign(s, {
    level: 5,
    jade: 1,
    xp: 1240,
    unlocked: 6,
    pill: true,
    sigil: 1,
  });
  s.forge.fill(12);
  w.breakthrough(s);
  for (let j = 0; j < 100 && s.trial === 1; j++) w.tick(s);
  assert.equal(s.trial, 2);
  const auto = structuredClone(s);
  assert.ok(!parry(s));
  s.paused = true;
  w.tick(s);
  assert.equal(s.beat, 0);
  s.paused = false;
  for (let i = 0; i < 60; i++) {
    if (i === 8) assert.ok(parry(s));
    assert.deepEqual(restore(backup(s)), s);
    w.tick(s);
    if (i === 19) {
      advance(auto, auto.time + 2000);
      assert.ok(s.vital > auto.vital);
    }
  }
  advance(auto, auto.time + 4000);
  auto.time = s.time;
  assert.deepEqual(auto, s);
  assert.deepEqual([s.level, s.jade, s.pill, s.sigil], [6, 0, false, 0]);
});
import { selectField, shelter, incarnate } from "../../src/domain.ts";
test("分身随境界增加、两域互斥，实战命中计入主角战报", () => {
  const s = w.fresh();
  s.turn = 4;
  assert.equal(incarnate(s, 100), 0);
  s.level = 6;
  assert.equal(incarnate(s, 100), 65);
  assert.ok(!selectField(s, 1));
  s.level = 7;
  s.late = 2;
  assert.ok(selectField(s, 1));
  assert.equal(incarnate(s, 100), 210);
  assert.equal(shelter(s, 100), 100);
  assert.ok(selectField(s, 2));
  assert.equal(shelter(s, 100), 88);
  assert.equal(incarnate(s, 100), 130);
  s.turn = 3;
  const before = s.echoes;
  for (let j = 0; j < 12; j++) w.tick(s);
  assert.equal(s.echoes, before + 2);
  assert.ok(s.totals[0] > 0);
  assert.deepEqual(restore(backup(s)), s);
});
import { change } from "../../src/difficulty.ts";
test("入劫锁定难度与原关卡，进阶难度强化心魔及劫雷", () => {
  const a = w.fresh();
  Object.assign(a, { level: 6, xp: 1800, jade: 2, unlocked: 9 });
  const b = structuredClone(a);
  assert.ok(change(b, 3, w.travel));
  for (const s of [a, b]) {
    assert.ok(w.breakthrough(s));
    assert.ok(!change(s, 2, w.travel));
    assert.ok(!w.travel(s, 2));
    assert.ok(!w.challenge(s, 1));
    assert.equal(s.stage, 0);
  }
  assert.ok(b.shadow > a.shadow && b.blow > a.blow);
});
