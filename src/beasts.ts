import { variantHit } from "./variants.ts";
import type { State } from "./world.ts";
const eight = (): number[] => Array(8).fill(0);
export const beasts = () => ({
  eggs: eight(),
  aptitude: eight(),
  blood: eight(),
  mutation: eight(),
  evolution: eight(),
  spirit: 0,
  trap: 0,
  beastSeed: 0,
});
export const breeds = [
  "碧竹狸",
  "暮影狼",
  "萤灯灵",
  "云纹鹿",
  "岩甲龟",
  "赤羽鹤",
  "剑翎雀",
  "玄甲麟",
];
export const guardian = (i: number) => i === 3 || i === 7;
export const forms = ["幼生", "灵兽", "化形"];
export function validBeasts(s: State) {
  return (
    s.beastSeed <= 0xffffffff &&
    s.spirit <= 8 &&
    (!s.spirit || !!s.aptitude[s.spirit - 1]) &&
    s.trap <= 8 &&
    !guardian(s.trap - 1) &&
    s.aptitude.every((v, i) => {
      const b = s.blood[i],
        e = s.evolution[i],
        m = s.mutation[i];
      return v
        ? v >= 50 && v <= 100 && m <= 1 && e <= 2 && b >= [1, 1, 3][e] && b <= 6
        : !(b || m || e);
    })
  );
}
// 独立序列避免捕捉或孵化改变灵装掉落。
export function roll(s: State, n: number) {
  s.beastSeed = (Math.imul(s.beastSeed || s.seed, 1664525) + 1013904223) >>> 0;
  return Math.floor((s.beastSeed / 4294967296) * n);
}
export function capture(s: State, i: number) {
  if (guardian(i)) {
    if ((s.eggs[i] || s.aptitude[i]) && roll(s, 4) !== 0) return;
  } else {
    if (s.trap !== i + 1) return;
    s.trap = 0;
  }
  s.eggs[i]++;
  return breeds[i] + (guardian(i) ? "幼兽" : "灵卵");
}
export function setTrap(s: State, i: number) {
  if (
    !breeds[i] ||
    guardian(i) ||
    !Number.isInteger(i) ||
    s.trap ||
    s.herbs < 2
  )
    return false;
  s.herbs -= 2;
  s.trap = i + 1;
  return true;
}
export function hatch(s: State, i: number) {
  if (!Number.isInteger(i) || !s.eggs[i] || s.herbs < 3) return false;
  s.eggs[i]--;
  s.herbs -= 3;
  s.aptitude[i] = Math.max(s.aptitude[i], 50 + roll(s, 51));
  s.blood[i] = Math.min(6, s.blood[i] + 1);
  if (roll(s, 10) === 0) s.mutation[i] = 1;
  return true;
}
export function evolve(s: State, i: number) {
  if (!Number.isInteger(i) || !s.aptitude[i]) return false;
  const r = s.evolution[i],
    cost = 5 * (1 + r);
  if (r >= 2 || s.blood[i] < 1 + 2 * r || s.ore < cost) return false;
  s.ore -= cost;
  s.evolution[i]++;
  return true;
}
export function beastPower(s: State, i: number) {
  if (!s.aptitude[i]) return 0;
  return (
    Math.floor(s.aptitude[i] / 15) +
    s.blood[i] +
    4 * s.evolution[i] +
    5 * s.mutation[i]
  );
}
export const talents = [
  "每击回血",
  "每击增伤",
  "每击叠毒",
  "每三击回血",
  "主角减伤",
  "每击加内力",
  "每击扫侧翼",
  "对首领增伤",
];
export function talent(s: State, i: number) {
  const p = beastPower(s, i);
  return [
    Math.ceil(p / 3),
    p,
    Math.ceil(p / 4),
    p * 2,
    Math.ceil(p / 4),
    Math.ceil(p / 2),
    p,
    p * 2,
  ][i];
}
export const lineage = () => ({ echoBlood: Array<number>(8).fill(0) });
export const validLineage = (s: State) =>
  s.echoBlood.every(
    (v, i) =>
      !v ||
      (v <= 8 &&
        v !== i + 1 &&
        !!s.aptitude[v - 1] &&
        !!s.parentage[i] &&
        s.blood[i] >= 2),
  );
export function transmit(s: State) {
  const i = s.spirit - 1;
  if (
    !s.parentage[i] ||
    s.blood[i] < 2 ||
    s.parentage[i] === s.echoBlood[i] ||
    s.ore < 6
  )
    return false;
  s.ore -= 6;
  s.echoBlood[i] = s.parentage[i];
  return true;
}
export function fieldTalent(s: State, i: number) {
  if (!s.spirit) return 0;
  if (s.spirit === i + 1) return talent(s, i);
  return s.echoBlood[s.spirit - 1] === i + 1 ? Math.ceil(talent(s, i) / 2) : 0;
}
export function companionStrike(s: State, max: number) {
  const i = s.spirit - 1;
  if (i < 0) return 0;
  let hit = variantHit(s, max);
  for (const k of [i, s.echoBlood[i] - 1]) {
    if (k < 0) continue;
    const n = fieldTalent(s, k);
    if (k === 0 || (k === 3 && s.turn % 3 === 0))
      s.hp = Math.min(max, s.hp + n);
    if (k === 2) s.poison = Math.min(60, s.poison + n);
    if (k === 5) s.inner = Math.min(100, s.inner + n);
    if (k === 1 || (k === 7 && s.wave === 3)) hit += n;
  }
  return hit;
}
