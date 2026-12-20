import { gates } from "./beyond.ts";
import type { State } from "./world.ts";
export const lands = [
  "青竹村",
  "云关古道",
  "黑风寨",
  "万剑冢",
  "幽冥鬼域",
  "荒古战场",
  "冰封雪山",
  "赤炎火山",
  "东海龙宫",
  "九重天",
];
export const ten = (): number[] => Array(10).fill(0);
export const atlas = () => ({ region: 0, lastRegion: 0, conquests: ten() });
export const openLand = (s: State, i: number) =>
  Number.isInteger(i) && i >= 0 && i < 10 && (!i || !!s.conquests[i - 1]);
export function validAtlas(s: State) {
  return (
    (!s.region || (!s.mode && openLand(s, s.region - 1))) &&
    (!s.lastRegion || openLand(s, s.lastRegion - 1)) &&
    s.conquests.every((n, i) => !n || openLand(s, i))
  );
}
export const terrain = (s: State) =>
  s.region ? [0, 1, 3, 4, 6, 7, 8, 9, 10, 11][s.region - 1] : s.stage;
const encounters = [
  [0, 1, 4, 3],
  [1, 5, 2, 3],
  [1, 4, 6, 7],
  [6, 2, 5, 7],
  [2, 6, 1, 3],
  [4, 1, 6, 7],
  [5, 4, 1, 3],
  [4, 5, 2, 7],
  [2, 5, 4, 3],
  [6, 5, 2, 7],
];
export const route = (s: State, main: number[][]) =>
  gates[s.portal - 1]?.[4] ??
  (s.region ? encounters[s.region - 1] : main[s.stage]);
