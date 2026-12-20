import type { State } from "./world.ts";
import { roll } from "./beastRoll.ts";
export const variants = () => ({
  variantKind: Array<number>(8).fill(0),
  dryBirths: Array<number>(8).fill(0),
  bornRare: false,
});
export const validVariants = (s: State) =>
  (!s.bornRare || !!s.mutation[s.offspring - 1]) &&
  s.variantKind.every(
    (v, i) =>
      v <= 3 &&
      (!v || !!s.mutation[i]) &&
      s.dryBirths[i] <= 4 &&
      (!s.dryBirths[i] || !!s.parentage[i]),
  );
export const shades = [0xff92dc, 0xff9652, 0x58e4ff, 0xffe774];
export const variantLabels = [
  "原色",
  "炎纹 · 每击追加 6 伤害",
  "碧潮 · 每击恢复 3 气血",
  "金羽 · 每击回复 3 内力",
];
export const chance = (s: State, a: number, b: number) =>
  s.dryBirths[a] === 4 ? 100 : 10 + 25 * (s.mutation[a] + s.mutation[b]);
export function inheritColor(s: State, a: number, b: number) {
  s.bornRare = roll(s, 100) < chance(s, a, b);
  if (!s.bornRare) {
    s.dryBirths[a]++;
    return;
  }
  s.dryBirths[a] = 0;
  s.mutation[a] = 1;
  s.variantKind[a] ||= s.variantKind[b] || 1 + roll(s, 3);
}
export function tune(s: State, v: number) {
  const i = s.spirit - 1;
  if (
    !s.mutation[i] ||
    ![1, 2, 3].includes(v) ||
    s.variantKind[i] === v ||
    s.dust < 12
  )
    return false;
  s.dust -= 12;
  s.variantKind[i] = v;
  return true;
}
export function variantHit(s: State, max: number) {
  const k = s.variantKind[s.spirit - 1];
  if (k === 2) s.hp = Math.min(max, s.hp + 3);
  if (k === 3) s.inner = Math.min(100, s.inner + 3);
  return k === 1 ? 6 : 0;
}
