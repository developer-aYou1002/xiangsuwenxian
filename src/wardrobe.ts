import type { State } from "./world.ts";
import type { Gear } from "./loot.ts";
const slots = 10;
export const wardrobeState = () => ({
  presets: Array<number>(13 * 3 * slots).fill(0),
  polish: Array<number>(13 * slots).fill(0),
});
export const markFor = (s: State, id: number) => (id ? 9 + id : s.path + 1);
// 散修与八流派、十二位道友职业的六件共鸣属性。
const boosts = [0, 2, 1, 3, 4, 3, 0, 5, 4, 1, 0, 2, 5, 5, 0, 0, 2, 1, 3, 4, 2];
export const resonanceStat = (mark: number) => boosts[mark - 1];
export const resonanceValue = (stat: number) => [24, 12, 18, 18, 40, 30][stat];
export function validWardrobe(s: State) {
  return (
    s.polish.every(
      (n, k) => n <= 6 && (!n || k < 10 || !!s.bond[Math.floor(k / 10) - 1]),
    ) &&
    s.presets.every(
      (id, k) =>
        !id ||
        ((k < 30 || s.bond[Math.floor(k / 30) - 1]) &&
          s.bag.some((g) => g.id === id && g.slot === k % 10)),
    )
  );
}
export function preset(s: State, id: number, page: number) {
  const offset = (id * 3 + page) * slots;
  return s.presets.slice(offset, offset + slots);
}
export function canApply(s: State, id: number, row: number[]) {
  return (
    row.some(Boolean) &&
    row.every((n) => {
      if (!n) return true;
      const pos = s.racks.indexOf(n);
      return !(
        (id && s.outfit.includes(n)) ||
        (pos >= 0 && Math.floor(pos / 10) + 1 !== id)
      );
    })
  );
}
export function wearDown(s: State) {
  if (!s.mode || !s.duration) return;
  const ids = new Set(s.outfit);
  for (const id of s.team)
    if (id)
      for (const n of s.racks.slice((id - 1) * slots, id * slots)) ids.add(n);
  for (const g of s.bag)
    if (ids.has(g.id)) g.durability = Math.max(0, g.durability - 10);
}
export function wornBy(s: State, id: number) {
  return id ? s.racks.slice((id - 1) * slots, id * slots) : s.outfit;
}
export function polishCost(rank: number) {
  return (rank + 1) ** 2 * 50;
}
export function workshop(s: State, key: string, n: number, id: number) {
  if (
    !Number.isInteger(id) ||
    id < 0 ||
    id > s.bond.length ||
    (id && !s.bond[id - 1]) ||
    !Number.isInteger(n) ||
    n < 0
  )
    return false;
  const row = wornBy(s, id);
  if (n < 3) {
    const offset = (id * 3 + n) * slots;
    if (key === "record" || key === "forget") {
      if (key === "record" && !row.some(Boolean)) return false;
      s.presets.splice(
        offset,
        slots,
        ...(key === "forget" ? Array(10).fill(0) : row),
      );
      return true;
    }
    if (key === "apply") {
      const saved = preset(s, id, n);
      if (!canApply(s, id, saved)) return false;
      if (id) s.racks.splice((id - 1) * slots, slots, ...saved);
      else s.outfit = saved;
      return true;
    }
  }
  const g = s.bag.find((g) => g.id === n);
  if (!g) return false;
  if (key === "repair" && g.durability < 100 && s.gold >= 100) {
    s.gold -= 100;
    g.durability = 100;
    return true;
  }
  if (row[g.slot] !== n) return false;
  if (key === "mark" && s.dust >= 5 && g.mark !== markFor(s, id)) {
    s.dust -= 5;
    g.mark = markFor(s, id);
    g.locked = true;
    return true;
  }
  const index = id * slots + g.slot,
    r = s.polish[index],
    cost = polishCost(r);
  if (key === "polish" && r < 6 && s.gold >= cost) {
    s.gold -= cost;
    s.polish[index]++;
    return true;
  }
  return false;
}
