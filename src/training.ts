import { companionStrike } from "./beasts.ts";
import type { State } from "./world.ts";
export function training() {
  return {
    ore: 0,
    herbs: 0,
    inner: 0,
    poison: 0,
    root: 0,
    meridian: 0,
    cave: 0,
    pet: 0,
    pills: 0,
    craft: [0, 0, 0],
    manual: [0, 0, 0, 0, 0, 0],
    school: [0, 0],
    fusion: 0,
  };
}
export const roots = [
  "未觉醒",
  "火 · 攻击 +8",
  "木 · 每击回复 5",
  "水 · 闪避 +12%",
];
export const books = [
  "落叶剑法",
  "追风步",
  "血煞诀",
  "回春功",
  "五毒经",
  "万剑归宗",
];
export const effects = [
  "外功 · 每层增伤 3",
  "轻功 · 每层闪避 3%",
  "秘术 · 每层吸血 4%",
  "内功 · 每层回血 2",
  "毒功 · 每击叠毒，每层加 2",
  "剑阵 · 满内力时每层追加 15 伤害",
];
export const ranks = [
  "未习",
  "初窥门径",
  "略有小成",
  "登堂入室",
  "融会贯通",
  "炉火纯青",
  "出神入化",
];
export function validTraining(s: State) {
  return (
    s.inner <= 100 &&
    s.root <= 3 &&
    s.poison <= 60 &&
    s.fusion <= 1 &&
    [
      s.cave,
      s.pet,
      s.pills,
      s.meridian,
      ...s.craft,
      ...s.manual,
      ...s.school,
    ].every((v) => v <= 6) &&
    s.school.every((v) => !v || s.manual[v - 1] > 0) &&
    (!s.school[0] || s.school[0] !== s.school[1])
  );
}
export const active = (s: State, i: number) =>
  s.school.includes(i + 1) ? s.manual[i] : 0;
export function traits(s: State) {
  const [helm, boots, belt] = s.craft;
  const sets = Math.min(...s.craft);
  return {
    power:
      active(s, 0) * 3 + s.meridian * 2 + sets * 5 + (s.root === 1 ? 8 : 0),
    guard: helm * 2 + sets,
    life: belt * 24 + s.pills * 15,
    dodge: boots * 2 + active(s, 1) * 3 + (s.root === 3 ? 12 : 0),
    speed: boots * 3 + s.meridian,
    insight: s.cave * 2,
    luck: sets * 5,
    sets,
  };
}
export function train(s: State, key: string, i: number) {
  if (!Number.isInteger(i) || i < 0) return false;
  if (
    key === "root" &&
    i >= 1 &&
    i <= 3 &&
    s.level >= 1 &&
    s.root !== i &&
    s.gold >= 80
  ) {
    s.gold -= 80;
    s.root = i;
    return true;
  }
  if (key === "book" && s.manual[i] < 6 && s.unlocked >= i) {
    const cost = 40 * (s.manual[i] + 1) ** 2;
    if (s.gold < cost) return false;
    s.gold -= cost;
    s.manual[i]++;
    return true;
  }
  if (key === "mount" && s.manual[i]) {
    const slot = s.school.indexOf(i + 1);
    if (slot >= 0) s.school[slot] = 0;
    else if (s.school.includes(0)) s.school[s.school.indexOf(0)] = i + 1;
    else return false;
    return true;
  }
  if (
    key === "fuse" &&
    s.level >= 2 &&
    !s.fusion &&
    s.school.every((v) => v && s.manual[v - 1] >= 3) &&
    s.ore >= 5
  ) {
    s.ore -= 5;
    s.fusion = 1;
    return true;
  }
  if (key === "craft" && s.craft[i] < 6 && s.ore >= s.craft[i] + 1) {
    s.ore -= s.craft[i] + 1;
    s.craft[i]++;
    return true;
  }
  if (key === "pills" && s.herbs >= 4 && s.pills < 6) {
    s.herbs -= 4;
    s.pills++;
    s.hp += 15;
    return true;
  }
  if (key === "pet" && s.herbs >= 6 && s.pet < 6) {
    s.herbs -= 6;
    s.pet++;
    return true;
  }
  if (key === "cave" || key === "meridian") {
    const cost = 100 * (1 + s[key]) ** 2;
    if (s[key] >= 6 || s.gold < cost) return false;
    s.gold -= cost;
    s[key]++;
    return true;
  }
  return false;
}
export function strike(s: State, base: number, max: number) {
  const a = traits(s);
  s.inner = Math.min(100, s.inner + 20 + a.speed);
  s.poison = Math.min(60, s.poison + 2 * active(s, 4));
  let amount = base + companionStrike(s, max) + s.poison + s.pet * 4;
  if (s.inner === 100) {
    amount += 15 * active(s, 5) + s.meridian * 4;
    if (s.fusion && s.school.every(Boolean)) amount += Math.floor(base / 2);
    s.inner = 0;
  }
  s.hp = Math.min(
    max,
    s.hp +
      Math.floor(amount * active(s, 2) * 0.04) +
      active(s, 3) * 2 +
      (s.root === 2 ? 5 : 0),
  );
  return amount;
}
