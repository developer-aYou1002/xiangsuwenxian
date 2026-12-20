import assert from "node:assert/strict";
import test from "node:test";
import { fresh, tick } from "../../src/world.ts";
import { restore, backup, advance } from "../../src/save.ts";
import { expandHouse, yardPage } from "../../src/yard.ts";
function cottage() {
  const s = fresh();
  s.gold = 5000;
  s.timber = 40;
  s.herbs = 80;
  return s;
}
test("旧档获得小筑，扩建扣费且受上限限制", () => {
  const old = fresh();
  delete old.houseTier;
  const t = restore(backup(old));
  assert.equal(t.houseTier, 1);
  assert.ok(!expandHouse(t));
  const s = cottage();
  assert.ok(expandHouse(s) && expandHouse(s) && !expandHouse(s));
  assert.equal(s.gold, 3500);
  assert.equal(s.timber, 28);
  assert.match(yardPage(restore(backup(s)), "yard", 0), /栖霞山庄/);
  s.houseTier = 4;
  assert.throws(() => restore(backup(s)));
});
import { arrangePiece, craftPiece, comfort } from "../../src/interior.ts";
test("家具制作扣费，摆放不可覆盖，移动收纳与扩建解锁", () => {
  const s = cottage();
  assert.ok(craftPiece(s, 2) && !craftPiece(s, 2));
  assert.equal(s.timber, 38);
  assert.equal(s.gold, 4880);
  assert.ok(!arrangePiece(s, 4, 1) && !arrangePiece(s, 0, 5));
  assert.ok(arrangePiece(s, 0, 1) && !arrangePiece(s, 1, 1));
  assert.ok(arrangePiece(s, 0, 2) && arrangePiece(s, 2, 1));
  assert.ok(expandHouse(s) && arrangePiece(s, 1, 8));
  assert.equal(comfort(restore(backup(s))), 3);
  assert.ok(arrangePiece(s, 2, 0));
  assert.equal(s.decor[2], 1);
  s.placedAt[1] = 2;
  assert.throws(() => restore(backup(s)));
});
import { fishFarm } from "../../src/pond.ts";
import { leisure } from "../../src/pastime.ts";
test("鱼塘沿用十地渔获，不能同时出售与放养，暂停冻结，离线只结算一次", () => {
  const s = cottage();
  assert.ok(!fishFarm(s, "yardPondStock", 0));
  leisure(s, "lifeBegin", 0);
  advance(s, s.time + 15000);
  assert.ok(leisure(s, "lifeTake", 0));
  assert.ok(
    fishFarm(s, "yardPondStock", 0) && !fishFarm(s, "yardPondStock", 0),
  );
  leisure(s, "lifeSell", 0);
  assert.equal(s.fish[0], 0);
  assert.ok(
    fishFarm(s, "yardPondFeed", 0) && !fishFarm(s, "yardPondReturn", 0),
  );
  s.paused = true;
  advance(s, s.time + 60000);
  assert.ok(!fishFarm(s, "yardPondTake", 0));
  const t = restore(backup(s));
  t.paused = false;
  advance(t, t.time + 60000);
  const dust = t.dust;
  assert.ok(fishFarm(t, "yardPondTake", 0) && !fishFarm(t, "yardPondTake", 0));
  assert.equal(t.dust, dust + 1);
  assert.ok(fishFarm(t, "yardPondReturn", 0));
  assert.equal(t.fish[0], 1);
  t.stocked[0] = 10;
  assert.throws(() => restore(backup(t)));
});
import { cultivate } from "../../src/herbBeds.ts";
test("家园药田等级、三种收成、单次浇灌与独立宗门存档", () => {
  const s = cottage();
  assert.ok(!cultivate(s, "yardBedSow", 3));
  expandHouse(s);
  expandHouse(s);
  for (let i = 0; i < 3; i++) {
    assert.ok(
      cultivate(s, "yardBedSow", i * 4) && !cultivate(s, "yardBedSow", i * 4),
    );
    assert.ok(
      cultivate(s, "yardBedWater", i) && !cultivate(s, "yardBedWater", i),
    );
    assert.equal(s.bloomAt[i], 200 * (i + 1));
    assert.ok(!cultivate(s, "yardBedPick", i));
  }
  const t = restore(backup(s));
  advance(t, t.time + 60000);
  const before = [t.herbs, t.medicine, t.dust];
  for (let i = 0; i < 3; i++)
    assert.ok(
      cultivate(t, "yardBedPick", i) && !cultivate(t, "yardBedPick", i),
    );
  assert.deepEqual(
    [t.herbs, t.medicine, t.dust],
    before.map((n, i) => n + [7, 4, 6][i]),
  );
  assert.deepEqual(t.crop, s.crop);
  restore(backup(t));
});
import { tend, penArt } from "../../src/pasture.ts";
test("兽园限位、照料结算、满资质和重复安置校验", () => {
  const s = cottage();
  s.aptitude[0] = 99;
  s.blood[0] = 1;
  s.spirit = 1;
  assert.ok(
    !tend(s, "yardPenAdd", 1) &&
      tend(s, "yardPenAdd", 0) &&
      !tend(s, "yardPenAdd", 0),
  );
  assert.match(penArt(s), /碧竹狸/);
  for (let j = 0; j < 2; j++) {
    assert.ok(
      tend(s, "yardPenFeed", 0) &&
        !tend(s, "yardPenRemove", 0) &&
        !tend(s, "yardPenTake", 0),
    );
    s.elapsedTicks += 900;
    assert.ok(tend(s, "yardPenTake", 0) && !tend(s, "yardPenTake", 0));
  }
  assert.equal(restore(backup(s)).aptitude[0], 100);
  assert.equal(s.spirit, 1);
  assert.equal(s.herbs, 72);
  expandHouse(s);
  s.penned[1] = 1;
  assert.throws(() => restore(backup(s)));
  s.penned[1] = 0;
  assert.ok(tend(s, "yardPenRemove", 0));
});
import { visit, guestArt } from "../../src/housemates.ts";
test("道友入住占位、外派离家、茶礼偏好与迁出冷却", () => {
  const s = cottage();
  s.bond[1] = s.bond[0] = 1;
  assert.ok(
    !visit(s, "yardGuestIn", 2) &&
      visit(s, "yardGuestIn", 1) &&
      !visit(s, "yardGuestIn", 0),
  );
  assert.match(guestArt(s), /沈青璃/);
  s.jobs[1] = 1;
  assert.equal(guestArt(s), "");
  assert.ok(!visit(s, "yardGuestTea", 1));
  s.jobs[1] = 0;
  arrangePiece(s, 0, 1);
  assert.ok(visit(s, "yardGuestTea", 1));
  assert.equal(s.teaUntil[1], 1100);
  assert.equal(s.herbs, 74);
  assert.equal(s.warmth[1], 3);
  assert.equal(s.bond[1], 2);
  assert.ok(
    visit(s, "yardGuestOut", 1) &&
      visit(s, "yardGuestIn", 1) &&
      !visit(restore(backup(s)), "yardGuestTea", 1),
  );
  s.elapsedTicks = 1100;
  assert.ok(visit(s, "yardGuestTea", 1));
  expandHouse(s);
  s.residents[1] = 2;
  assert.throws(() => restore(backup(s)));
});
import { sprite } from "../../src/yardUI.ts";
test("四行生活图集不回卷，星砂兰成熟使用右下角", () => {
  assert.match(sprite(15, "sprout", 0, 0), /background-position:100% 100%/);
  assert.match(sprite(4, "swim", 0, 0), /background-position:0% 33\./);
});
