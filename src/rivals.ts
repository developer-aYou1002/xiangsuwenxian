import { terrain } from "./atlas.ts";
import { has } from "./affixes.ts";
import type { State } from "./world.ts";
export const rivals = () => ({ blockHeal: 0, rivalTurn: 0 });
export const validRivals = (s: State) => s.blockHeal <= 3;
export const elite = (s: State) =>
  s.wave < 3 &&
  (s.rank > 0 || terrain(s) >= 3) &&
  (s.wave === 2 || s.rank >= 2);
export const roles = ["药师", "咒师", "盾卫", "游刺"];
export const raid = (s: State) =>
  elite(s) && !!s.flank[3] && s.rivalTurn % 2 === 1;
export const screen = (s: State, hit: number) =>
  Math.ceil(hit * (elite(s) && s.flank[2] ? 0.75 : 1) * (has(s, 7) ? 0.75 : 1));
export function enemySupport(s: State, max: number, acting: boolean) {
  s.rivalTurn++;
  if (acting) {
    if (s.flank[0] && s.enemy && !s.blockHeal && !s.poison && s.path !== 5)
      s.enemy = Math.min(max, s.enemy + Math.ceil(max * 0.045));
    if (s.flank[1] && s.rivalTurn % 3 === 0)
      s.swing = Math.min(13, s.swing + 4);
  }
  if (s.blockHeal) s.blockHeal--;
}
export function ambush(s: State, id: number, atk: number) {
  if (id === 10) s.blockHeal = 3;
  if (id === 8 && elite(s)) {
    const k = s.flank.findIndex(Boolean);
    if (k >= 0) s.flank[k] = Math.max(0, s.flank[k] - atk * 2);
  }
}
export const roleSummary = (s: State) =>
  elite(s)
    ? "精英" +
      (s.flank.some(Boolean)
        ? " · " + roles.filter((_, i) => s.flank[i]).join(" ")
        : "")
    : "";
