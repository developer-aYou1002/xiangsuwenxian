import type { State } from "./world.ts";
import { beastPower } from "./beasts.ts";
export const unison = () => ({
  uniteTicks: 0,
  uniteCD: 0,
  autoUnite: false,
  unionsCast: 0,
});
export const transformed = (s: State) => s.evolution[s.spirit - 1] === 2;
export const validUnison = (s: State) =>
  s.uniteCD <= 300 &&
  s.uniteTicks === Math.max(0, s.uniteCD - 220) &&
  (!s.uniteTicks || transformed(s)) &&
  (!s.uniteCD || !!s.unionsCast);
export const canUnite = (s: State) =>
  transformed(s) && !s.uniteCD && !!s.hp && !s.venture && !s.trial;
export function unite(s: State) {
  if (!canUnite(s)) return false;
  s.uniteTicks = 80;
  s.uniteCD = 300;
  s.unionsCast++;
  return true;
}
export function coolUnion(s: State) {
  if (s.uniteTicks) s.uniteTicks--;
  if (s.uniteCD) s.uniteCD--;
}
export function fuseHit(s: State, atk: number, max: number) {
  if (s.autoUnite && (s.wave === 3 || s.hp * 2 <= max)) unite(s);
  if (!s.uniteTicks) return 0;
  const p = beastPower(s, s.spirit - 1);
  s.hp = Math.min(max, s.hp + p);
  return p + Math.ceil(atk * 0.25);
}
export const unionLabel = (s: State) =>
  s.uniteTicks
    ? "合体中 " + Math.ceil(s.uniteTicks / 10) + "秒"
    : s.uniteCD
      ? "合体冷却 " + Math.ceil(s.uniteCD / 10) + "秒"
      : "灵兽合体";
