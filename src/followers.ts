import { edge } from "./heirlooms.ts";
import { loadout } from "./loot.ts";
import type { State } from "./world.ts";
export const professions = [
  "枪卫",
  "医修",
  "弓手",
  "符师",
  "冰剑",
  "乐师",
  "药师",
  "影卫",
  "盾卫",
  "毒师",
  "剑宗",
  "幻师",
];
export const four = () => [0, 0, 0, 0];
export const growth = () => ({
  allyXP: four(),
  allyLevel: four(),
  allyRealm: four(),
});
export const limitLevel = (realm: number) => 5 * (realm + 1);
export const threshold = (level: number) => 25 + level * 12;
export const realmPrice = (r: number) => 60 * (r + 1) ** 2;
export function validGrowth(s: State) {
  return s.allyRealm.every(
    (realm, i) =>
      realm <= 8 &&
      s.allyLevel[i] >= realm * 5 &&
      s.allyLevel[i] < limitLevel(realm) &&
      (s.bond[i] || !(realm || s.allyLevel[i] || s.allyXP[i])),
  );
}
export function allyStats(s: State, i: number) {
  const kit = loadout(s, i + 1);
  const level = s.allyLevel[i],
    realm = s.allyRealm[i];
  return {
    atk:
      kit.atk +
      (s.bond[i] === 5 ? 2 : 0) +
      edge(s, i) +
      s.bond[i] * 2 +
      s.relic[i] * 3 +
      Math.floor(level / 2) +
      realm * 3,
    hp:
      [136, 96, 105, 110, 115, 97, 98, 101, 155, 105, 118, 104][i] +
      level * 9 +
      realm * 28 +
      s.bond[i] * 6,
    def:
      kit.def +
      (s.vows[i] === 2 ? 4 : 0) +
      (s.questStep[i] === 3 ? s.personalArms[i] : 0) +
      [5, 2, 3, 3, 4, 2, 3, 3, 6, 2, 4, 3][i] +
      Math.floor(level / 3) +
      realm * 2,
    crit:
      kit.crit +
      (s.vows[i] === 1 ? 6 : 0) +
      [7, 4, 14, 6, 8, 6, 5, 18, 4, 8, 13, 10][i] +
      realm * 2,
    interval:
      [14, 19, 12, 16, 16, 14, 17, 11, 18, 15, 14, 16][i] -
      Math.floor(realm / 3),
  };
}
function levelUp(s: State, i: number) {
  const max = limitLevel(s.allyRealm[i]) - 1;
  while (s.allyLevel[i] < max && s.allyXP[i] >= threshold(s.allyLevel[i])) {
    s.allyXP[i] -= threshold(s.allyLevel[i]);
    s.allyLevel[i]++;
  }
  if (s.allyLevel[i] === 44) s.allyXP[i] = 0;
}
export function earn(s: State, xp: number) {
  for (const id of s.team)
    if (alive(s, id)) {
      s.allyXP[id - 1] += xp;
      levelUp(s, id - 1);
    }
}
export function advanceAlly(s: State, i: number) {
  if (!s.bond[i]) return false;
  const r = s.allyRealm[i],
    cost = realmPrice(r);
  if (r >= 8 || s.allyLevel[i] + 1 !== limitLevel(r) || s.gold < cost)
    return false;
  s.gold -= cost;
  s.allyRealm[i]++;
  s.allyLevel[i]++;
  levelUp(s, i);
  return true;
}
export const fallen = 9999;
export function alive(s: State, id: number) {
  return id > 0 && s.team.includes(id) && s.wounds[id - 1] !== fallen;
}
export const health = (s: State, i: number) =>
  Math.max(0, allyStats(s, i).hp - s.wounds[i]);
export function healLowest(s: State, max: number, power: number) {
  let lowest = s.hp / max,
    target = 0;
  for (const id of s.team) {
    if (!alive(s, id)) continue;
    const ratio = health(s, id - 1) / allyStats(s, id - 1).hp;
    if (ratio < lowest) {
      lowest = ratio;
      target = id;
    }
  }
  if (target) s.wounds[target - 1] = Math.max(0, s.wounds[target - 1] - power);
  else if (s.hp > 0) s.hp = Math.min(max, s.hp + power);
  s.healed = target;
}
