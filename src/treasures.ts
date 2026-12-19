import type { State } from "./world.ts";
import { healLowest } from "./followers.ts";
export const treasures = () => ({
  destiny: [0, 0, 0, 0, 0],
  refined: treasuresList.map(() => 0),
  pulseCount: treasuresList.map(() => 0),
});
export const treasuresList = [
  "诛仙剑阵",
  "混沌钟",
  "万魂幡",
  "炼妖壶",
  "山河图",
  "九转莲台",
  "乾坤鼎",
  "雷神印",
  "翠篁医铃",
  "断岳枪魂",
  "霜焰双轮",
  "天枢帝诏",
];
export const tints = [
  0x7eeafa, 0xffc452, 0xbc91fa, 0x77e5c1, 0x9bd272, 0xff9cd4, 0xff9475,
  0x8ea7ff, 0x88ffa4, 0xf4bd77, 0x69edff, 0xff84ce,
];
export const interval = [3, 0, 1, 2, 1, 3, 1, 6, 3, 2, 3, 4];
export const sources = [0, 2, 6, 9];
export const forgeable = (s: State, i: number) =>
  i < 8 || !!s.conquests[sources[i - 8]];
export function description(i: number, r: number) {
  return [
    `每三击追加 ${r * 14} 伤害`,
    `持有者每次减伤 ${r * 4}%`,
    `每击叠毒 ${r}，全队共用，最多 60`,
    `每两击自身回复 ${r * 6} 气血`,
    `每击追加 ${r * 4} 侧翼伤害`,
    `每三击治疗血线最低者 ${r * 10}`,
    `对首领额外伤害 ${r * 5}，削盾 ${r * 8}`,
    `每六击封招并追加 ${r * 18} 伤害`,
    `三击治疗最低血线 ${r * 9}，医修或药师持有时翻倍`,
    `两击追加 ${r * 10} 伤害，枪卫或盾卫持有时削盾 ${r * 14}`,
    `三击追加 ${r * 12} 群伤，冰修或火修主角持有时翻倍`,
    `四击追加 ${r * 18} 伤害，对首领翻倍并封招`,
  ][i];
}
export function validTreasures(s: State) {
  const bound = s.destiny.filter(Boolean);
  return (
    new Set(bound).size === bound.length &&
    s.destiny.every(
      (v, id) => !v || ((!id || s.bond[id - 1]) && s.refined[v - 1] > 0),
    ) &&
    s.refined.every(
      (v, i) =>
        (!v || forgeable(s, i)) &&
        v <= 5 &&
        s.pulseCount[i] < (v ? interval[i] || 1 : 1),
    )
  );
}
export const refineCost = (r: number) => ({
  ore: 2 * (r + 1),
  gold: 100 * (r + 1) ** 2,
});
export function refine(s: State, i: number) {
  const r = s.refined[i];
  if (!Number.isInteger(i) || r === undefined || !forgeable(s, i) || r >= 5)
    return false;
  const cost = refineCost(r);
  if (s.gold < cost.gold || s.ore < cost.ore) return false;
  s.gold -= cost.gold;
  s.ore -= cost.ore;
  s.refined[i]++;
  return true;
}
export function bind(s: State, id: number, i: number) {
  if (
    !Number.isInteger(id) ||
    !Number.isInteger(i) ||
    !s.refined[i] ||
    id < 0 ||
    id > s.bond.length ||
    (id && !s.bond[id - 1])
  )
    return false;
  const old = s.destiny.indexOf(i + 1);
  if (old >= 0) s.destiny[old] = 0;
  if (old !== id) s.destiny[id] = i + 1;
  return true;
}
export function guard(s: State, id: number, hit: number) {
  return s.destiny[id] === 2
    ? Math.floor((hit * (100 - 4 * s.refined[1])) / 100)
    : hit;
}
export function pulse(s: State, id: number, max: number) {
  const i = s.destiny[id] - 1,
    r = s.refined[i],
    out = { damage: 0, area: 0 };
  if (!interval[i] || ++s.pulseCount[i] < interval[i]) return out;
  s.pulseCount[i] = 0;
  switch (i) {
    case 0:
      out.damage = r * 14;
      break;
    case 2:
      s.poison = Math.min(60, s.poison + r);
      break;
    case 3:
      if (id) s.wounds[id - 1] = Math.max(0, s.wounds[id - 1] - 6 * r);
      else s.hp = Math.min(max, s.hp + 6 * r);
      break;
    case 4:
      out.area = 4 * r;
      break;
    case 5:
      healLowest(s, max, 10 * r);
      break;
    case 6:
      if (s.wave === 3) {
        s.ward = Math.max(0, s.ward - r * 8);
        out.damage = r * 5;
      }
      break;
    case 8:
      healLowest(s, max, r * ([2, 7].includes(id) ? 18 : 9));
      break;
    case 9:
      out.damage = 10 * r;
      if ([1, 9].includes(id)) s.ward = Math.max(0, s.ward - 14 * r);
      break;
    case 10:
      out.area = r * (!id && [6, 7].includes(s.path) ? 24 : 12);
      break;
    case 11:
      out.damage = r * (s.wave === 3 ? 36 : 18);
      if (s.wave === 3) s.sealNext = true;
      break;
    case 7:
      s.sealNext = true;
      out.damage = r * 18;
      break;
  }
  return out;
}
