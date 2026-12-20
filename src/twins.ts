import { towerTier } from "./spire.ts";
import { terrain } from "./atlas.ts";
import { danger, monster, type State } from "./world.ts";
export const twins = () => ({
  twin: 0,
  twinRound: 0,
  twinWins: 0,
  focusTwin: false,
});
export const dual = (s: State) => s.rank >= 3 && s.wave === 3;
export const twinLimit = (s: State) =>
  dual(s) ? Math.ceil(danger(s).hp * 0.55) : 0;
export const validTwins = (s: State) =>
  s.twin <= twinLimit(s) && s.twinRound < 4;
export const bonusTiers = (s: State) =>
  Math.max(
    0,
    Math.min(
      8,
      Math.ceil(
        ((s.mode === 2 ? towerTier(s) : terrain(s) + (s.mode ? 2 : 0)) +
          s.rank * 2) /
          1.5,
      ) - s.level,
    ),
  );
export function deal(s: State, amount: number) {
  if (s.twin && (s.focusTwin || !s.enemy))
    s.twin = Math.max(0, s.twin - amount);
  else s.enemy = Math.max(0, s.enemy - amount);
}
export function twinBlow(s: State, atk: number, def: number, sealed: boolean) {
  if (!s.twin) return 0;
  s.twinRound = (s.twinRound + 1) % 4;
  if (sealed) return 0;
  const smash = monster(s) === 3;
  if (
    !s.twinRound &&
    !smash &&
    s.enemy &&
    !s.blockHeal &&
    !s.poison &&
    s.path !== 5
  )
    s.enemy = Math.min(danger(s).hp, s.enemy + Math.ceil(danger(s).hp * 0.04));
  return Math.max(
    1,
    Math.round(atk * (smash && !s.twinRound ? 1.25 : 0.52) - def * 0.6),
  );
}
