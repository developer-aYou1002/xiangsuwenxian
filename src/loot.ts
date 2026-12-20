import { recordDrop } from "./farm.ts";
import { pickupDecision } from "./pickup.ts";
import { validSoul, spiritValue } from "./potential.ts";
import { validTemper, power } from "./temper.ts";
import { validSockets, inlays } from "./sockets.ts";
import { legends } from "./umbral.ts";
import { reserved } from "./decks.ts";
import {
  affinity,
  patterns,
  affinities,
  rewardIndex,
  familyAt,
  slotAt,
  slots,
} from "./relicBook.ts";
import { keep } from "./protection.ts";
import { price } from "./fragments.ts";
import { terrain } from "./atlas.ts";
import { resonanceStat, resonanceValue, markFor, wornBy } from "./wardrobe.ts";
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
export const families = ["赤霄", "寒霜", "苍雷", "鹿鸣", "玄将", ...patterns];
export const parts = [
  "剑",
  "镜",
  "印",
  "头冠",
  "衣甲",
  "护腕",
  "腰带",
  "鞋子",
  "项链",
  "戒指",
];
export const mainStat = [0, 1, 2, 1, 1, 5, 3, 4, 4, 2];
export const bonuses = ["攻击", "防御", "暴击%", "吸血%", "群伤%", "破甲"];
const baseEffects = [
  "每五击陨火 +18",
  "每六击冰封，叠加缩短间隔（最短 3 击）",
  "暴击追加雷伤 +9",
  "每击恢复气血 +2",
  "对首领增伤 +6",
];
export const effects = [
  ...baseEffects,
  ...affinities.map((i) => baseEffects[i]),
];
export type Gear = {
  id: number;
  slot: number;
  family: number;
  grade: number;
  gem: number;
  locked: boolean;
  mods: number[];
  mark: number;
  durability: number;
  soul?: number[];
  temper?: number[];
  sockets?: number[];
  dark?: number;
};
export const capacity = 72;
export function inventory(seed: number) {
  return {
    seed: seed >>> 0,
    serial: 0,
    bag: [] as Gear[],
    outfit: Array<number>(parts.length).fill(0),
    salvage: 0,
    dust: 0,
  };
}
export function validBag(s: State) {
  if (
    s.seed > 0xffffffff ||
    s.salvage > 6 ||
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
      Object.keys(g).length !==
        9 +
          Number("soul" in g) +
          Number("temper" in g) +
          Number("dark" in g) +
          Number("sockets" in g) ||
      !validSoul(g) ||
      !validTemper(g) ||
      !validSockets(g) ||
      ("dark" in g && (!g.dark || !within(g.dark, legends.length))) ||
      !within(g.mark, 21) ||
      !within(g.durability, 100) ||
      !within(g.id, s.serial) ||
      !g.id ||
      ids.has(g.id) ||
      !within(g.slot, parts.length - 1) ||
      !within(g.grade, 6) ||
      !within(g.family, families.length - 1) ||
      (g.family >= 5 &&
        (!slots.includes(g.slot) ||
          g.grade < (g.family >= 15 ? 4 : 3) ||
          !s.collected[(g.family - 5) * 3 + slots.indexOf(g.slot)])) ||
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
  const used = new Set<number>();
  for (let owner = 0; owner <= s.bond.length; owner++) {
    for (const [slot, id] of equipped(s, owner).entries()) {
      if (!id) continue;
      if (
        used.has(id) ||
        (owner && !s.bond[owner - 1]) ||
        !s.bag.some((g) => g.id === id && g.slot === slot)
      )
        return false;
      used.add(id);
    }
  }
  return true;
}
export function racks() {
  return { racks: Array<number>(4 * parts.length).fill(0) };
}
export function equipped(s: State, owner = 0) {
  return wornBy(s, owner);
}
export function wearer(s: State, id: number) {
  if (s.outfit.includes(id)) return 0;
  const index = s.racks.indexOf(id);
  return index < 0 ? -1 : 1 + Math.floor(index / parts.length);
}
function assign(s: State, owner: number, slot: number, id: number) {
  if (!owner) s.outfit[slot] = id;
  else s.racks[(owner - 1) * parts.length + slot] = id;
}
// 保存随机序列位置，离线补算和逐帧运行产生相同的掉落。
function roll(s: State, n: number) {
  s.seed = (Math.imul(s.seed, 1664525) + 1013904223) >>> 0;
  return Math.floor((s.seed / 4294967296) * n);
}
export const title = (g: Gear) =>
  (g.soul?.[2] ? "觉醒 · " : "") +
  (g.dark ? "暗金 · " + legends[g.dark - 1][0] + " · " : "") +
  (g.temper ? "★".repeat(g.temper[1]) + " +" + g.temper[0] + " " : "") +
  grades[g.grade] +
  " · " +
  families[g.family] +
  parts[g.slot];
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
  let grade = chief ? 1 + Math.floor(s.rank / 2) : 0;
  while (grade < 6 && roll(s, 100) < 13 + 2 * terrain(s)) grade++;
  const index = chief && s.region ? rewardIndex(s, roll(s, 100)) : -1;
  if (index >= 0) grade = Math.max(grade, index >= 30 ? 4 : 3);
  const family =
    index >= 0
      ? familyAt(index)
      : chief && roll(s, 100) < 40
        ? foe === 3
          ? 3
          : 4
        : roll(s, 3);
  if (chief) s.blackOre++;
  const dark =
    chief && s.clears && s.rank && s.seed % 100 < 5
      ? 1 + ((s.seed >>> 9) % legends.length)
      : 0;
  const result = storeItem(s, { index, family, grade, exchange: false, dark });
  recordDrop(s, grade, dark, !!result, chief ? foe : -1);
  if (chief && s.target && (!result || s.target !== index + 1))
    s.shards[s.target - 1]++;
  return result;
}
export function exchange(s: State, i: number) {
  if (
    !Number.isInteger(i) ||
    i < 0 ||
    i >= s.shards.length ||
    s.shards[i] < price(i) ||
    s.bag.length >= capacity
  )
    return false;
  const result = storeItem(s, {
    index: i,
    family: familyAt(i),
    grade: i >= 30 ? 4 : 3,
    exchange: true,
  });
  if (!result) return false;
  s.shards[i] -= price(i);
  return true;
}
function storeItem(
  s: State,
  {
    index,
    family,
    grade,
    exchange,
    dark = 0,
  }: {
    dark?: number;
    index: number;
    family: number;
    grade: number;
    exchange: boolean;
  },
) {
  const g: Gear = {
    ...(dark ? { dark } : {}),
    id: ++s.serial,
    slot: index >= 0 ? slotAt(index) : roll(s, parts.length),
    family,
    grade,
    gem: 0,
    locked:
      !!dark ||
      keep(s, grade, index) ||
      exchange ||
      (index >= 0 && s.target === index + 1),
    mods: [],
    mark: 0,
    durability: 100,
  };
  while (g.mods.length < Math.min(5, grade)) g.mods.push(affix(s, g));
  const acquired = () => {
    if (index >= 0) s.collected[index] = 1;
    if (g.slot === 0) s.blades[g.family] = 1;
    return title(g);
  };
  const decision = pickupDecision(s, g);
  if (decision === "lock") g.locked = true;
  if (decision !== "salvage") {
    if (s.bag.length < capacity) {
      s.bag.push(g);
      return acquired();
    }
    // 满包仅替换未锁、未穿戴且未加工的低阶掉落。
    let weakest: Gear | undefined;
    for (const old of s.bag)
      if (
        !old.locked &&
        !old.soul &&
        !old.temper &&
        !old.sockets &&
        !old.dark &&
        !old.gem &&
        !old.mark &&
        !reserved(s, old.id) &&
        wearer(s, old.id) < 0 &&
        old.grade < (weakest?.grade ?? grade)
      )
        weakest = old;
    if (weakest) {
      s.dust += weakest.grade + 1;
      s.bag[s.bag.indexOf(weakest)] = g;
      return acquired();
    }
  }
  s.dust += grade + 1;
}
export function manage(s: State, key: string, id: number, owner = 0) {
  if (
    !Number.isInteger(owner) ||
    owner < 0 ||
    owner > s.bond.length ||
    (owner && !s.bond[owner - 1])
  )
    return false;
  if (key === "strip" || key === "recommend") {
    for (let slot = 0; slot < parts.length; slot++) {
      let best = 0;
      if (key === "recommend") {
        const current = equipped(s, owner)[slot];
        const available = s.bag.filter(
          (g) => g.slot === slot && (g.id === current || wearer(s, g.id) < 0),
        );
        best =
          available.sort((a, b) => score(b, owner) - score(a, owner))[0]?.id ??
          0;
      }
      assign(s, owner, slot, best);
    }
    return true;
  }
  if (key === "autoLock") {
    s.autoLock = (s.autoLock + 1) % 4;
    return true;
  }
  if (key === "filter") {
    s.salvage = (s.salvage + 1) % 7;
    return true;
  }
  const g = s.bag.find((x) => x.id === id);
  if (!g) return false;
  const previous = wearer(s, id),
    worn = previous >= 0;
  if (key === "don") {
    if (worn) assign(s, previous, g.slot, 0);
    assign(s, owner, g.slot, previous === owner ? 0 : id);
    return true;
  }
  if (key === "lock") {
    g.locked = !g.locked;
    return true;
  }
  if (key === "scrap" && !worn && !g.locked && !reserved(s, g.id)) {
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
  if (key === "reroll" || /^wash[0-4]$/.test(key)) {
    const selected =
      key === "reroll" ? g.mods.length - 1 : Number(key.slice(-1));
    if (selected < 0 || selected >= g.mods.length || s.dust < 3) return false;
    s.dust -= 3;
    g.mods[selected] = affix(s, g);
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
export const intrinsic = (g: Gear) =>
  1 + Math.floor(g.grade / 2) + g.gem + power(g);
export function score(g: Gear, owner: number) {
  const weights = [
    [3, 2, 2, 2, 1, 1],
    [2, 4, 1, 3, 1, 1],
    [4, 3, 1, 2, 1, 1],
    [3, 1, 4, 1, 1, 3],
    [2, 2, 1, 1, 4, 1],
  ][[0, 1, 2, 3, 4, 4, 2, 2, 3, 1, 4, 3, 4][owner]];
  return (
    intrinsic(g) * weights[mainStat[g.slot]] +
    g.grade * 3 +
    (g.soul ? spiritValue(g) * weights[g.soul[0]] : 0) +
    (g.sockets ? inlays(g).reduce((a, v, i) => a + v * weights[i], 0) : 0) +
    g.mods.reduce((sum, v) => sum + (v % 10) * weights[Math.floor(v / 10)], 0)
  );
}
// 两件、三件额外属性依次取自同一套配置，图鉴和实战共用。
const setStats = [
  [1, 3],
  [2, 4],
  [5, 0],
  [0, 5],
  [3, 2],
  [1, 0],
  [4, 1],
  [0, 4],
  [3, 1],
  [2, 5],
  [1, 2],
  [4, 0],
  [5, 2],
];
export function setBonus(family: number, count: number) {
  const pair = setStats[family - 5];
  if (!pair || count < 2) return [];
  return pair
    .slice(0, count - 1)
    .map((stat, i) => ({ stat, value: (i ? 6 : 3) + (family >= 15 ? 2 : 0) }));
}
export const setText = (family: number, count = 3) =>
  setBonus(family, count)
    .map(({ stat, value }, j) => j + 2 + "件 " + bonuses[stat] + " +" + value)
    .join(" · ");
export function loadout(s: State, owner = 0) {
  const values = [0, 0, 0, 0, 0, 0],
    sets = families.map(() => 0),
    special = [0, 0, 0, 0, 0];
  const dark: number[] = [];
  let matching = 0;
  const mark = markFor(s, owner);
  for (const id of equipped(s, owner)) {
    if (!id) continue;
    const g = s.bag.find((x) => x.id === id)!;
    if (s.mode && !g.durability) continue;
    if (g.soul) values[g.soul[0]] += spiritValue(g);
    if (g.sockets) inlays(g).forEach((v, i) => (values[i] += v));
    if (g.dark) dark.push(g.dark);
    if (g.mark === mark) matching++;
    values[mainStat[g.slot]] += intrinsic(g) + s.polish[owner * 10 + g.slot];
    for (const m of g.mods) values[Math.floor(m / 10)] += m % 10;
    sets[g.family]++;
    if (g.grade >= 3) special[affinity(g.family)] += g.grade === 6 ? 2 : 1;
  }
  sets.forEach((n, i) => {
    if (n >= 2) {
      values[0] += 3;
      for (const b of setBonus(i, n)) values[b.stat] += b.value;
    }
    if (n >= 3) special[affinity(i)] += 2;
  });
  const stat = resonanceStat(mark);
  if (matching >= 6) values[stat] += resonanceValue(stat);
  const [atk, def, crit, drain, splash, pierce] = values;
  return {
    atk,
    def,
    crit,
    drain,
    splash,
    pierce,
    special,
    sets,
    matching,
    dark,
  };
}
