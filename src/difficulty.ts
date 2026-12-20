import type { State } from "./world.ts";
export const tiers = ["普通", "困难", "噩梦", "地狱", "天劫"];
export const rates = [1, 1.6, 2.5, 4, 6];
export const hpScale = [1, 1.55, 2.2, 2.65, 3.95];
export const atkScale = [1, 1.22, 1.51, 1.68, 2.05];
export const difficulty = () => ({ rank: 0, best: [0, 0, 0, 0, 0] });
export const validDifficulty = (s: State) =>
  s.rank <= 4 &&
  s.level >= s.rank * 2 &&
  s.best.every((v, i) => v <= 12 && (!v || !!s.laps || i * 2 <= s.level));
export function change(
  s: State,
  i: number,
  restart: (s: State, n: number) => boolean,
) {
  if (
    !Number.isInteger(i) ||
    i < 0 ||
    i > 4 ||
    i * 2 > s.level ||
    s.region ||
    s.venture ||
    s.trial ||
    s.mode ||
    i === s.rank
  )
    return false;
  s.rank = i;
  return restart(s, s.stage);
}
