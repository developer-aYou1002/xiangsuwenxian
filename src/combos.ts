import { alive, allyStats } from "./followers.ts";
import type { State } from "./world.ts";
export const pairs = [
  [5, 6],
  [7, 2],
  [11, 3],
  [8, 10],
  [9, 1],
];
export const duets = [
  "冰魄天音",
  "百花回春",
  "万剑穿云",
  "幽冥毒杀",
  "不动如山",
];
export const notes = [
  "全体封招",
  "群疗与护盾",
  "全屏剑雨",
  "后排斩杀与毒爆",
  "减伤与嘲讽",
];
export const combos = () => ({
  comboCD: [0, 0, 0, 0, 0],
  comboCount: 0,
  comboAt: 0,
  lastPair: 0,
  barrier: 0,
  bastion: 0,
});
export const validCombos = (s: State) =>
  s.comboCD.every((n) => n <= 100) &&
  s.lastPair <= 5 &&
  s.comboAt <= s.elapsedTicks &&
  s.bastion <= 35 &&
  s.barrier <= 200;
export function coolPairs(s: State) {
  if (s.bastion) s.bastion--;
  for (let k = 0; k < 5; k++) if (s.comboCD[k]) s.comboCD[k]--;
}
export function unite(s: State, id: number, max: number) {
  const out = { damage: 0, area: 0 };
  if (s.comboCount && s.elapsedTicks - s.comboAt < 10) return out;
  const k = pairs.findIndex(
    (row) => row.includes(id) && row.every((n) => alive(s, n)),
  );
  if (k < 0 || s.comboCD[k]) return out;
  s.comboCD[k] = 100;
  s.lastPair = k + 1;
  s.comboAt = s.elapsedTicks;
  s.comboCount++;
  const power =
    12 + pairs[k].reduce((sum, n) => sum + allyStats(s, n - 1).atk, 0);
  if (k === 0) {
    s.sealNext = true;
    out.area = power;
  }
  if (k === 1) {
    s.hp = Math.min(max, s.hp + power);
    for (const n of s.team)
      if (alive(s, n)) s.wounds[n - 1] = Math.max(0, s.wounds[n - 1] - power);
    s.barrier = Math.min(200, power * 2);
  }
  if (k === 2) {
    out.area = power * 2;
    out.damage = power;
  }
  if (k === 3) {
    out.damage = power + 2 * s.poison;
    s.poison = 0;
    const i = s.flank.findIndex(Boolean);
    if (i >= 0) s.flank[i] = 0;
  }
  if (k === 4) s.bastion = 35;
  return out;
}
export function protect(s: State, hit: number) {
  const reduced = s.bastion ? Math.floor(hit * 0.65) : hit,
    blocked = Math.min(s.barrier, reduced);
  s.barrier -= blocked;
  return reduced - blocked;
}
