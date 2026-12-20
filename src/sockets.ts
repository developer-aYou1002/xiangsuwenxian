import type { Gear } from "./loot.ts";
import type { State } from "./world.ts";
export const stones = ["空孔", "赤晶", "青玉", "黄晶", "炎符", "霜符", "雷符"];
const stat = [0, 0, 1, 2, 3, 4, 5];
export const words = [
  { code: "456", title: "焚天", index: 0, value: 12 },
  { code: "564", title: "玄冰", index: 1, value: 10 },
  { code: "645", title: "雷鸣", index: 4, value: 24 },
];
export const word = (g: Gear) =>
  words.find((w) => g.sockets?.join("") === w.code);
export const validSockets = (g: Gear) =>
  !("sockets" in g) ||
  (Array.isArray(g.sockets) &&
    g.sockets.length >= 1 &&
    g.sockets.length <= 3 &&
    g.sockets.every((n) => Number.isInteger(n) && !!stones[n]));
export function inlays(g: Gear) {
  const v = [0, 0, 0, 0, 0, 0];
  for (const n of g.sockets || []) if (n) v[stat[n]] += n <= 3 ? 3 : 2;
  const w = word(g);
  if (w) v[w.index] += w.value;
  return v;
}
export function socket(s: State, g: Gear, n: number) {
  if (!s.bag.includes(g) || !Number.isInteger(n)) return false;
  if (n === 0) {
    if (s.ore < 3 || (g.sockets?.length || 0) >= 3) return false;
    s.ore -= 3;
    (g.sockets ??= []).push(0);
  } else {
    const j = g.sockets?.indexOf(0) ?? -1;
    if (!g.sockets || !stones[n] || j < 0 || s.dust < 4) return false;
    s.dust -= 4;
    g.sockets[j] = n;
  }
  g.locked = true;
  return true;
}
export function unseat(s: State, g: Gear, j: number) {
  if (!s.bag.includes(g) || !Number.isInteger(j) || !g.sockets?.[j])
    return false;
  g.sockets[j] = 0;
  s.dust += 2;
  return true;
}
