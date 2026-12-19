import type { State } from "./world.ts";
export const grades = [
  "凡器",
  "灵器",
  "宝器",
  "法器",
  "仙器",
  "神器",
  "太古神器",
];
export const families = ["赤霄", "寒霜", "苍雷", "鹿鸣", "玄将"];
export const parts = ["剑", "镜", "印"];
export const bonuses = ["攻击", "防御", "暴击%", "吸血%", "群伤%", "破甲"];
export const effects = [
  "每五击陨火 +18",
  "每六击冰封，叠加缩短间隔（最短 3 击）",
  "暴击追加雷伤 +9",
  "每击恢复气血 +2",
  "对首领增伤 +6",
];
export type Gear = {
  id: number;
  slot: number;
  family: number;
  grade: number;
  gem: number;
  locked: boolean;
  mods: number[];
};
export const capacity = 36;
export function inventory(seed: number) {
  return {
    seed: seed >>> 0,
    serial: 0,
    bag: [] as Gear[],
    outfit: [0, 0, 0],
    salvage: 0,
    dust: 0,
  };
}
export function validBag(s: State) {
  if (
    s.seed > 0xffffffff ||
    s.salvage > 3 ||
    !Array.isArray(s.bag) ||
    s.bag.length > capacity
  )
    return false;
  const ids = new Set<number>();
  const within = (v: number, max: number) =>
    Number.isInteger(v) && v >= 0 && v <= max;
  for (const g of s.bag) {
    if (
      !g ||
      typeof g !== "object" ||
      Object.keys(g).length !== 7 ||
      !within(g.id, s.serial) ||
      !g.id ||
      ids.has(g.id) ||
      !within(g.slot, 2) ||
      !within(g.grade, 6) ||
      !within(g.family, 4) ||
      !within(g.gem, 3) ||
      typeof g.locked !== "boolean" ||
      !Array.isArray(g.mods) ||
      g.mods.length !== Math.min(5, g.grade) ||
      !g.mods.every((v) => within(v, 59) && v % 10 > 0) ||
      new Set(g.mods.map((v) => Math.floor(v / 10))).size !== g.mods.length
    )
      return false;
    ids.add(g.id);
  }
  return s.outfit.every(
    (id, i) => !id || s.bag.some((g) => g.id === id && g.slot === i),
  );
}
// 保存随机序列位置，离线补算和逐帧运行产生相同的掉落。
function roll(s: State, n: number) {
  s.seed = (Math.imul(s.seed, 1664525) + 1013904223) >>> 0;
  return Math.floor((s.seed / 4294967296) * n);
}
export const title = (g: Gear) =>
  grades[g.grade] + " · " + families[g.family] + parts[g.slot];
function affix(s: State, g: Gear) {
  const pool = bonuses
    .map((_, i) => i)
    .filter((i) => !g.mods.some((m) => Math.floor(m / 10) === i));
  return (
    pool[roll(s, pool.length)] * 10 + 1 + roll(s, 2 + Math.floor(g.grade / 2))
  );
}
export function drop(s: State, chief: boolean, foe: number) {
  if (!chief && roll(s, 100) >= 26) return;
  let grade = chief ? 1 : 0;
  while (grade < 6 && roll(s, 100) < 13 + 2 * s.stage) grade++;
  const family = chief && roll(s, 100) < 40 ? (foe === 3 ? 3 : 4) : roll(s, 3);
  const g: Gear = {
    id: ++s.serial,
    slot: roll(s, 3),
    family,
    grade,
    gem: 0,
    locked: false,
    mods: [],
  };
  while (g.mods.length < Math.min(5, grade)) g.mods.push(affix(s, g));
  if (grade >= s.salvage) {
    if (s.bag.length < capacity) {
      s.bag.push(g);
      return title(g);
    }
    // 满包仅替换未锁、未穿戴且未加工的低阶掉落。
    let weakest: Gear | undefined;
    for (const old of s.bag)
      if (
        !old.locked &&
        !old.gem &&
        !s.outfit.includes(old.id) &&
        old.grade < (weakest?.grade ?? grade)
      )
        weakest = old;
    if (weakest) {
      s.dust += weakest.grade + 1;
      s.bag[s.bag.indexOf(weakest)] = g;
      return title(g);
    }
  }
  s.dust += grade + 1;
}
export function manage(s: State, key: string, id: number) {
  if (key === "filter") {
    s.salvage = (s.salvage + 1) % 4;
    return true;
  }
  const g = s.bag.find((x) => x.id === id);
  if (!g) return false;
  const worn = s.outfit[g.slot] === id;
  if (key === "don") {
    s.outfit[g.slot] = worn ? 0 : id;
    return true;
  }
  if (key === "lock") {
    g.locked = !g.locked;
    return true;
  }
  if (key === "scrap" && !worn && !g.locked) {
    s.bag.splice(s.bag.indexOf(g), 1);
    s.dust += 1 + g.grade + g.gem * 2;
    return true;
  }
  if (key === "gem" && s.dust >= 5 && g.gem < 3) {
    s.dust -= 5;
    g.gem++;
    g.locked = true;
    return true;
  }
  if (key === "reroll" && s.dust >= 3 && g.mods.length) {
    s.dust -= 3;
    g.mods[g.mods.length - 1] = affix(s, g);
    g.locked = true;
    return true;
  }
  if (key === "recast" && s.dust >= 8 && g.grade < 6) {
    s.dust -= 8;
    g.grade++;
    if (g.mods.length < 5) g.mods.push(affix(s, g));
    g.locked = true;
    return true;
  }
  return false;
}
export const intrinsic = (g: Gear) => 1 + Math.floor(g.grade / 2) + g.gem;
export function loadout(s: State) {
  const values = [0, 0, 0, 0, 0, 0],
    sets = [0, 0, 0, 0, 0],
    special = [0, 0, 0, 0, 0];
  for (const id of s.outfit) {
    if (!id) continue;
    const g = s.bag.find((x) => x.id === id)!;
    values[g.slot] += intrinsic(g);
    for (const m of g.mods) values[Math.floor(m / 10)] += m % 10;
    sets[g.family]++;
    if (g.grade >= 3) special[g.family] += g.grade === 6 ? 2 : 1;
  }
  sets.forEach((n, i) => {
    if (n >= 2) values[0] += 3;
    if (n === 3) special[i] += 2;
  });
  const [atk, def, crit, drain, splash, pierce] = values;
  return { atk, def, crit, drain, splash, pierce, special, sets };
}
