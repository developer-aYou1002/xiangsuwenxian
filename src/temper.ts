import type { Gear } from "./loot.ts";
import type { State } from "./world.ts";
export const validTemper = (g: Gear) =>
  !("temper" in g) ||
  (Array.isArray(g.temper) &&
    g.temper.length === 2 &&
    g.temper.every((n) => Number.isInteger(n) && n >= 0) &&
    g.temper[0] <= 6 &&
    g.temper[1] * 2 <= g.temper[0]);
export const power = (g: Gear) =>
  g.temper ? g.temper[0] + g.temper[1] * 2 : 0;
export function quote(s: State, g: Gear, star: boolean) {
  const [l, k] = g.temper || [0, 0],
    n = star ? k + 1 : l + 1;
  const gold = n * (star ? 650 : 100),
    ore = star ? 0 : n * 2,
    dust = star ? n * 8 : 0;
  const ready =
    (star ? l >= n * 2 : n <= 6) &&
    s.gold >= gold &&
    s.ore >= ore &&
    s.dust >= dust;
  const label = star
    ? k === 3
      ? "三星已满"
      : l < n * 2
        ? "精炼 +" + n * 2 + " 后可升星"
        : "升星 · " + gold + " 铜 " + dust + " 砂"
    : l === 6
      ? "精炼已满"
      : "精炼 · " + gold + " 铜 " + ore + " 铁";
  return { gold, ore, dust, ready, label };
}
export function temper(s: State, g: Gear, star: boolean) {
  const q = quote(s, g, star);
  if (!q.ready || !s.bag.includes(g)) return false;
  s.gold -= q.gold;
  s.ore -= q.ore;
  s.dust -= q.dust;
  (g.temper ??= [0, 0])[Number(star)]++;
  g.locked = true;
  return true;
}
