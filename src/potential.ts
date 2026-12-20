import type { Gear } from "./loot.ts";
import type { State } from "./world.ts";
export const validSoul = (g: Gear) =>
  !("soul" in g) ||
  (Array.isArray(g.soul) &&
    g.soul.length === 3 &&
    g.soul.every(Number.isInteger) &&
    g.soul[0] >= 0 &&
    g.soul[0] < 6 &&
    g.soul[1] >= 1 &&
    g.soul[1] <= 9 &&
    g.soul[2] >= 0 &&
    g.soul[2] <= 1 &&
    (!g.soul[2] || !!g.temper?.[1]) &&
    g.grade >= 2);
export const spiritValue = (g: Gear) =>
  g.soul ? g.soul[1] * (1 + g.soul[2]) : 0;
export function formulas(g: Gear) {
  return g.mods.flatMap((m, i) =>
    g.mods
      .slice(i + 1)
      .map((n) => ({
        from: m,
        with: n,
        stat: (Math.floor(m / 10) + Math.floor(n / 10) + 1) % 6,
        value: Math.ceil(((m % 10) + (n % 10)) / 2),
      })),
  );
}
export function merge(s: State, g: Gear, i: number) {
  const recipe = formulas(g)[i];
  if (
    !s.bag.includes(g) ||
    !Number.isInteger(i) ||
    !recipe ||
    s.dust < 10 ||
    g.soul
  )
    return false;
  g.soul = [recipe.stat, recipe.value, 0];
  g.locked = true;
  s.dust -= 10;
  return true;
}
export function awaken(s: State, g: Gear) {
  if (
    !s.bag.includes(g) ||
    !g.soul ||
    g.soul[2] ||
    !g.temper?.[1] ||
    s.dust < 15 ||
    s.gold < 1000
  )
    return false;
  s.dust -= 15;
  s.gold -= 1000;
  g.soul[2] = 1;
  g.locked = true;
  return true;
}
