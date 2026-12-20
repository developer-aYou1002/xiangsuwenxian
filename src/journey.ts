import { tales } from "./legends.ts";
import { maxAllies, normalize } from "./formation.ts";
import { allyStats, alive, healLowest } from "./followers.ts";
import type { State } from "./world.ts";
export const skins = [
  "逐风剑客",
  "竹隐散修",
  "霜华剑仙",
  "赤焰刀客",
  "丹翎枪修",
  "花雨伞修",
  "青林弓手",
  "星罗符师",
];
export const requirements = [
  "后天",
  "初始",
  "炼气",
  "寒玉杖",
  "青藤杖",
  "流云衣",
  "绿松石",
  "太虚印",
];
export function unlocked(s: State, i: number) {
  const [a, b, c] = s.found;
  return (
    [
      !!s.laps || s.level >= 1,
      true,
      !!s.laps || s.level >= 3,
      a >= 2,
      a >= 1,
      b >= 1,
      c >= 1,
      c >= 3,
    ][i] === true
  );
}
export function look(s: State) {
  const [a, b, c] = s.worn;
  if (s.matchGear) {
    if (c === 3) return 8;
    if (a >= 2) return 4;
    if (b) return 6;
    if (c) return 7;
    if (a) return 5;
  }
  return s.skin || (s.level >= 3 ? 3 : s.level ? 1 : 2);
}
export function choose(s: State, i: number) {
  if (!Number.isInteger(i) || (i !== 0 && !unlocked(s, i - 1))) return false;
  s.matchGear = false;
  s.skin = i;
  return true;
}
export function journey() {
  return {
    matchGear: false,
    pierced: 0,
    skin: 0,
    bond: [0, 0, 0, 0],
    relic: [0, 0, 0, 0],
    team: [0, 0],
  };
}
export function validJourney(s: State) {
  return (
    (!s.skin || unlocked(s, s.skin - 1)) &&
    s.team.every((id) => !id || s.bond[id - 1] > 0) &&
    s.team.length <= maxAllies(s) &&
    new Set(s.team.filter(Boolean)).size === s.team.filter(Boolean).length &&
    s.relic.every((n, i) => !n || s.bond[i] > 0)
  );
}
export const companions = [
  ["苏红绫", "丹翎枪 · 双倍助攻", "那年寨门失火，我只来得及带走父亲的枪。"],
  ["沈青璃", "花雨伞 · 每击回血", "云关石灯下，是我种下的第一株药草。"],
  ["林知秋", "穿云箭 · 对首领三倍助攻", "我循着一支断箭，追了玄将三年。"],
  ["云知月", "镇魂符 · 每四击封招", "剑冢的符是师父留下的。如今轮到我守山。"],
  ...tales,
];
export const price = (rank: number) => 30 * (rank + 1) ** 2;
export function party(s: State, key: string, i: number) {
  if (!Number.isInteger(i) || !companions[i]) return false;
  if (key === "swap") {
    if (!s.bond[i] || s.jobs[i]) return false;
    const slot = s.team.indexOf(i + 1);
    if (slot >= 0) s.team[slot] = 0;
    else if (s.team.includes(0)) s.team[s.team.indexOf(0)] = i + 1;
    else if (s.team.length < maxAllies(s)) s.team.push(i + 1);
    else return false;
    normalize(s);
    return true;
  }
  if (
    !["invite", "gift"].includes(key) ||
    (i < 4 ? s.unlocked < i : !s.bond[i]) ||
    (key === "gift" && !s.bond[i])
  )
    return false;
  const list = key === "gift" ? s.relic : s.bond;
  const cost = price(list[i]);
  if (list[i] >= 5 || s.gold < cost) return false;
  s.gold -= cost;
  list[i]++;
  return true;
}
export function assist(s: State, max: number, actors = s.team) {
  const bond = s.team.filter(
    (id) => alive(s, id) && s.bond[id - 1] >= 3,
  ).length;
  let damage = 0;
  for (const id of actors) {
    if (!alive(s, id)) continue;
    const power = allyStats(s, id - 1).atk;
    if (id === 2) healLowest(s, max, power);
    damage += power * (id === 1 ? 2 : id === 3 && s.wave === 3 ? 3 : 1);
  }
  return bond >= 2 ? Math.floor(damage * 1.5) : damage;
}
