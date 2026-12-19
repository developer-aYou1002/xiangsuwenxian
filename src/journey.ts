import type { State } from "./world.ts";
export const skins = [
  "逐风剑客",
  "竹隐散修",
  "霜华剑仙",
  "赤焰刀客",
  "丹翎枪修",
  "花雨伞修",
  "青林弓手",
  "星罗符师",
];
export const requirements = [
  "武者",
  "初始",
  "炼气",
  "寒玉杖",
  "青藤杖",
  "流云衣",
  "绿松石",
  "太虚印",
];
export function unlocked(s: State, i: number) {
  const [a, b, c] = s.found;
  return (
    [s.level >= 1, true, s.level >= 3, a >= 2, a >= 1, b >= 1, c >= 1, c >= 3][
      i
    ] === true
  );
}
export const look = (s: State) =>
  s.skin || (s.level >= 3 ? 3 : s.level ? 1 : 2);
export function choose(s: State, i: number) {
  if (!Number.isInteger(i) || (i !== 0 && !unlocked(s, i - 1))) return false;
  s.skin = i;
  return true;
}
export function journey() {
  return { skin: 0 };
}
export function validJourney(s: State) {
  return !s.skin || unlocked(s, s.skin - 1);
}
