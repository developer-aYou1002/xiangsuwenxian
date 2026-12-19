import type { State } from "./world.ts";
export const tiers = ["普通", "困难", "噩梦", "地狱", "天劫"];
export const rates = [1, 1.6, 2.5, 4, 6];
export const hpScale = [1, 1.65, 2.5, 3.5, 5];
export const atkScale = [1, 1.25, 1.55, 1.85, 2.2];
export const difficulty = () => ({ rank: 0, best: [0, 0, 0, 0, 0] });
export const validDifficulty = (s: State) =>
  s.rank <= 4 &&
  s.level >= s.rank * 2 &&
  s.best.every((v, i) => v <= 12 && (!v || i * 2 <= s.level));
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
    s.mode ||
    i === s.rank
  )
    return false;
  s.rank = i;
  return restart(s, s.stage);
}
