import type { State } from "./world.ts";
export const patterns = [
  "篁影",
  "霞心",
  "黑煞",
  "万刃",
  "渡魂",
  "赤旗",
  "霜翎",
  "熔心",
  "沧溟",
  "星阙",
];
export const affinities = [3, 2, 4, 0, 3, 4, 1, 0, 1, 2];
export const slots = [0, 4, 9];
export const relicBook = () => ({
  collected: Array<number>(patterns.length * 3).fill(0),
});
export const validBook = (s: State) =>
  (!s.target || canTrack(s, s.target - 1)) && s.collected.every((n) => n <= 1);
export const tracking = () => ({ target: 0 });
export const canTrack = (s: State, i: number) =>
  Number.isInteger(i) &&
  i >= 0 &&
  i < s.collected.length &&
  Math.floor(i / 3) === s.region - 1;
export const affinity = (family: number) =>
  family < 5 ? family : affinities[family - 5];
export function rewardIndex(s: State, chance: number) {
  if (!s.region) return -1;
  return chance < 30 ? (s.region - 1) * 3 + Math.floor(chance / 10) : -1;
}
export const familyAt = (i: number) => 5 + Math.floor(i / 3);
export const slotAt = (i: number) => slots[i % 3];
