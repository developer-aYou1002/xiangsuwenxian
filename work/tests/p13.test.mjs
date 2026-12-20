import { normalize } from "../../src/formation.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { restore, advance, backup } from "../../src/save.ts";
import { expand } from "../../src/legends.ts";
import { companions } from "../../src/journey.ts";
import { profiles, book } from "../../src/hearts.ts";
const veteran = () =>
  restore(readFileSync("work/tests/party-save.json", "utf8"));
test("十二人档案独立，未结识隐世人物不泄露", () => {
  const s = veteran();
  assert.equal(profiles.length, 12);
  assert.equal(new Set(profiles.map((p) => p[2])).size, 12);
  assert.ok(!book(s, "heart11").includes(companions[11][0]));
  expand(s);
  s.bond.fill(1);
  for (const [i, p] of profiles.entries())
    assert.ok(book(s, "heart" + i).includes(p[2]));
});
import { present } from "../../src/affection.ts";
test("偏好提升、越级拦截与资源保护", () => {
  const s = veteran(),
    ore = s.ore;
  assert.ok(!present(s, 7, 0));
  assert.ok(present(s, 0, 0));
  assert.equal(s.ore, ore - 4);
  assert.equal(s.bond[0], 4);
  assert.ok(present(s, 0, 1));
  assert.equal(s.warmth[0], 4);
  for (let n = 0; n < 3; n++) present(s, 0, 0);
  assert.equal(restore(backup(s)).warmth[0], 12);
  assert.ok(!present(s, 0, 0));
  s.herbs = 0;
  assert.ok(!present(s, 1, 1));
  s.warmth[7] = 1;
  assert.throws(() => restore(backup(s)));
});
import { resolveLetter, accompany, letters } from "../../src/personal.ts";
test("十二份委托与两条分支，阵亡不计进度且结局不重复领奖", () => {
  for (const [i, l] of letters.entries())
    for (const cmd of ["stay", "pursue"]) {
      const s = veteran();
      expand(s);
      s.chapters.fill(2);
      s.bond.fill(3);
      s.team = [i + 1, 0, 0, 0];
      assert.ok(resolveLetter(s, i, "accept"));
      assert.ok(!resolveLetter(s, i, cmd));
      s.wounds[i] = 9999;
      accompany(s, true);
      assert.equal(s.questWins[i], 0);
      s.wounds[i] = 0;
      accompany(s, false);
      assert.equal(s.questWins[i], Number(!l[2]));
      for (let k = 0; k < 12; k++) accompany(s, true);
      assert.equal(s.questWins[i], l[1]);
      assert.ok(resolveLetter(s, i, cmd));
      assert.ok(!resolveLetter(s, i, "stay"));
      assert.ok(book(s, "heart" + i).includes(cmd === "stay" ? l[7] : l[5]));
    }
});
test("离线同行与分段推进相同", () => {
  const s = veteran();
  resolveLetter(s, 0, "accept");
  s.paused = false;
  const t = structuredClone(s);
  for (let j = 0; j < 40; j++) advance(s, s.time + 1000);
  advance(t, t.time + 40000);
  assert.deepEqual(t, s);
  assert.equal(restore(backup(s)).questWins[0], 6);
});
import { talent, forgeArm, traditions } from "../../src/heirlooms.ts";
import { allyStats } from "../../src/followers.ts";
test("两条专武路线的属性、独立天赋和铸造上限", () => {
  assert.equal(new Set(traditions.map((t) => t[1])).size, 12);
  for (const branch of [2, 3]) {
    const s = veteran();
    assert.ok(!forgeArm(s, 0));
    s.questStep[0] = branch;
    s.questWins[0] = 6;
    const before = allyStats(s, 0);
    for (let j = 0; j < 3; j++) assert.ok(forgeArm(s, 0));
    assert.ok(!forgeArm(s, 0));
    const after = allyStats(s, 0);
    assert.equal(after.atk - before.atk, branch === 2 ? 12 : 9);
    assert.equal(after.def - before.def, branch === 2 ? 0 : 3);
    s.attacks[0] = 3;
    assert.equal(talent(s, 0, false, 1, 1), 120);
    s.attacks[0] = 4;
    assert.equal(talent(s, 0, false, 1, 1), 0);
    assert.equal(restore(backup(s)).personalArms[0], 3);
    s.personalArms[0] = 4;
    assert.throws(() => restore(backup(s)));
  }
});
import { vow, relation } from "../../src/oaths.ts";
test("好感与委托门槛、道侣唯一、金兰共存、解除与坏档拦截", () => {
  const s = veteran();
  assert.ok(!vow(s, 0, 1));
  for (let i = 0; i < 2; i++) {
    s.warmth[i] = 12;
    s.bond[i] = 5;
    s.questWins[i] = letters[i][1];
    s.questStep[i] = 2;
  }
  const base = allyStats(s, 0);
  book(s, "heart0-ask1");
  assert.equal(relation(s, 0), "知己");
  assert.ok(vow(s, 0, 1));
  assert.equal(allyStats(s, 0).crit, base.crit + 6);
  assert.ok(!vow(s, 1, 1));
  assert.ok(vow(s, 1, 2));
  assert.equal(relation(restore(backup(s)), 1), "金兰");
  assert.ok(vow(s, 0, 0));
  assert.deepEqual(allyStats(s, 0), base);
  assert.ok(vow(s, 0, 2));
  assert.equal(allyStats(s, 0).def, base.def + 4);
  s.vows[0] = s.vows[1] = 1;
  assert.throws(() => restore(backup(s)));
});
import { mantle, mantles } from "../../src/allyRobes.ts";
test("九境装饰互异，隐藏不绘制", () => {
  const s = veteran();
  const frames = new Set();
  let blocks = [];
  const g = {
    fillStyle(c) {
      blocks.push(c);
      return this;
    },
    fillRect(...rect) {
      blocks.push(rect);
    },
  };
  for (let i = 0; i < 9; i++) {
    s.allyRealm[0] = i;
    blocks = [];
    mantle(g, s, 0, 0, 0, 0);
    frames.add(JSON.stringify(blocks));
  }
  assert.equal(frames.size, mantles.length);
  blocks = [];
  s.showMantles = false;
  mantle(g, s, 0, 0, 0, 0);
  assert.equal(blocks.length, 0);
});
test("十二人扩容后两种结局均可存取、同行与离线复算", () => {
  for (const cmd of ["stay", "pursue"]) {
    const s = veteran();
    expand(s);
    s.chapters.fill(2);
    s.bond.fill(5);
    for (let i = 0; i < 12; i++) {
      s.team = [i + 1, 0, 0, 0];
      s.warmth[i] = 12;
      assert.ok(resolveLetter(s, i, "accept"));
      for (let n = 0; n < 12; n++) accompany(s, true);
      assert.ok(resolveLetter(s, i, cmd));
      assert.ok(forgeArm(s, i));
      assert.ok(vow(s, i, i ? 2 : 1));
    }
    s.team = [1, 6, 9, 12];
    normalize(s);
    s.paused = false;
    const t = restore(backup(s));
    for (let k = 0; k < 30; k++) advance(s, s.time + 1000);
    advance(t, t.time + 30000);
    assert.deepEqual(t, s);
    assert.deepEqual(restore(backup(t)).vows, s.vows);
  }
});
import { act } from "../../src/squad.ts";
test("十二天赋的触发与未触发条件、实战伤害和战报归属", () => {
  for (let i = 0; i < 12; i++) {
    const s = veteran();
    expand(s);
    s.chapters.fill(2);
    s.bond.fill(3);
    s.team = [i + 1, 0, 0, 0];
    normalize(s);
    s.questStep[i] = 2;
    s.questWins[i] = letters[i][1];
    s.attacks[i] = 1;
    s.wave = 0;
    s.hp = 100;
    s.enemy = 10000;
    s.wounds[i] = 0;
    s.sealNext = false;
    s.interrupted = false;
    s.poison = 0;
    s.inner = 0;
    s.flank.fill(0);
    assert.equal(talent(s, i, false, 100, 10000), 0, traditions[i][0]);
    s.attacks[i] = 12;
    s.wave = 3;
    s.hp = 80;
    s.enemy = 2000;
    s.wounds[i] = 1;
    s.sealNext = true;
    s.poison = 1;
    s.inner = 50;
    s.flank = [100, 0, 0];
    assert.equal(
      talent(s, i, true, 100, 10000),
      traditions[i][3],
      traditions[i][0],
    );
  }
  const s = veteran();
  s.phase = 8;
  s.cooldown.fill(0);
  s.attacks[0] = 2;
  s.wave = 0;
  s.enemy = 50000;
  const t = structuredClone(s);
  t.questStep[0] = 2;
  t.questWins[0] = 6;
  const hit = (x) =>
    act(
      x,
      () => 1000,
      () => 50000,
      false,
    );
  assert.ok(hit(t).amount > hit(s).amount);
  assert.ok(t.totals[1] > s.totals[1]);
});
