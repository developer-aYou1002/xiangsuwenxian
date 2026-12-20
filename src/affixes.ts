import { terrain } from "./atlas.ts";
import type { State } from "./world.ts";
import { health, alive } from "./followers.ts";
export const affixes = () => ({
  modSeed: 0,
  mods: 0,
  revived: false,
  divided: false,
  thorns: 0,
  storms: 0,
});
export const modNames = [
  "嗜血",
  "分裂",
  "禁疗",
  "荆棘",
  "雷暴",
  "不灭",
  "狂怒",
  "铁壁",
  "猎杀",
];
export const has = (s: State, i: number) => !!(s.mods & (1 << i));
export const modText = (s: State) =>
  modNames.filter((_, i) => has(s, i)).join(" · ");
export const validAffixes = (s: State) =>
  s.mods < 512 &&
  modNames.filter((_, i) => has(s, i)).length === s.rank &&
  !(s.wave === 3 && has(s, 1)) &&
  s.modSeed <= 0xffffffff &&
  s.storms < 3 &&
  (!s.revived || has(s, 5)) &&
  (!s.divided || has(s, 1));
export function rollMods(s: State) {
  s.mods = s.thorns = s.storms = 0;
  s.revived = s.divided = false;
  const pool = modNames.map((_, i) => i).filter((i) => s.wave !== 3 || i !== 1);
  if (!s.rank && s.wave === 2 && terrain(s) >= 3)
    s.modSeed = (Math.imul(s.modSeed || s.seed, 1664525) + 1013904223) >>> 0;
  for (let j = 0; j < s.rank; j++) {
    s.modSeed = (Math.imul(s.modSeed || s.seed, 1664525) + 1013904223) >>> 0;
    const k = Math.floor((s.modSeed / 4294967296) * pool.length);
    const pick = pool.splice(k, 1)[0];
    s.mods |= 1 << pick;
    const conflict =
      pick === 1 ? 5 : pick === 5 ? 1 : pick === 6 ? 4 : pick === 4 ? 6 : -1;
    if (pool.includes(conflict)) pool.splice(pool.indexOf(conflict), 1);
  }
}
export function afterStrike(s: State, max: number, loss: number) {
  if (has(s, 3)) s.thorns += Math.floor(loss * 0.05);
  if (s.enemy) return;
  if (has(s, 5) && !s.revived) {
    s.revived = true;
    s.enemy = Math.ceil(max * 0.25);
  } else if (has(s, 1) && !s.divided) {
    s.divided = true;
    for (let i = 0; i < 2; i++)
      s.flank[i] = Math.max(s.flank[i], Math.ceil(max * 0.22));
  }
}
export function affixHit(s: State, hit: number, max: number) {
  if (!hit) return 0;
  if (has(s, 6) && s.enemy * 2 < max) hit = Math.ceil(hit * 1.4);
  if (has(s, 0) && s.enemy && !s.blockHeal && s.path !== 5 && !s.poison)
    s.enemy = Math.min(max, s.enemy + Math.ceil(hit * 0.4));
  if (has(s, 4) && ++s.storms === 3) {
    s.storms = 0;
    for (const id of s.team)
      if (alive(s, id)) {
        const i = id - 1,
          damage = Math.min(
            Math.ceil(hit * 0.25),
            Math.max(0, health(s, i) - 1),
          );
        s.wounds[i] += damage;
        s.totals[2 * s.front.length + id] += damage;
      }
    hit += Math.ceil(hit * 0.25);
  }
  const amount = hit + s.thorns;
  s.thorns = 0;
  return amount;
}
export function restrictHealing(
  s: State,
  hp: number,
  wounds: number[],
  old: number[],
) {
  let denied = Math.ceil(Math.max(0, s.hp - hp) / 2);
  s.hp -= denied;
  for (let i = 0; i < wounds.length; i++) {
    const n = Math.ceil(Math.max(0, wounds[i] - s.wounds[i]) / 2);
    s.wounds[i] += n;
    denied += n;
  }
  for (let j = s.front.length; j < 2 * s.front.length && denied; j++) {
    const n = Math.min(denied, Math.max(0, s.totals[j] - old[j]));
    s.totals[j] -= n;
    denied -= n;
  }
}
