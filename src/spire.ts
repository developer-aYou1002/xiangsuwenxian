import type { State } from "./world.ts";
export const spire = () => ({ climbing: false, chainTower: false, peak: 0 });
export const validSpire = (s: State) =>
  (!s.peak || !!s.clears) &&
  (!s.climbing || (s.mode === 2 && s.wave === 3 && !!s.clears));
export const towerTier = (s: State) =>
  s.climbing
    ? 4 + s.peak * 0.53 + (spiritIndex(s) >= 0 ? 1.6 : 0)
    : 2 + s.tower * 1.6;
export const spiritIndex = (s: State) =>
  s.climbing && s.peak % 10 === 9 ? Math.floor(s.peak / 10) % 10 : -1;
const rites = ["磐石", "灼心", "汲灵"];
export function gateName(floor: number) {
  return rites[Math.floor(floor / 10) % 3];
}
export function gateHit(s: State, damage: number) {
  if (!damage || spiritIndex(s) < 0 || s.interrupted) return damage;
  switch (Math.floor(s.peak / 10) % 3) {
    case 0:
      s.ward = Math.ceil(s.enemy * 0.05);
      break;
    case 1:
      return Math.ceil(damage * 1.35);
    case 2:
      s.inner = Math.max(0, s.inner - 25);
      break;
  }
  return damage;
}
