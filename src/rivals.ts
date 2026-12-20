import { terrain } from "./atlas.ts";
import { has } from "./affixes.ts";
import type { State } from "./world.ts";
export const rivals = () => ({ blockHeal: 0, rivalTurn: 0 });
export const validRivals = (s: State) => s.blockHeal <= 3;
export const elite = (s: State) =>
  s.wave < 3 &&
  (s.rank > 0 || terrain(s) >= 3) &&
  (s.wave === 2 || s.rank >= 2);
export const roles = ["药师", "咒师", "盾卫", "游刺"];
export function unitRole(s: State, i: number) {
  if (!elite(s)) return "随从";
  if (
    i === 1 &&
    (terrain(s) + s.rank + s.wave) % 4 !== 0 &&
    (terrain(s) + s.rank + s.wave) % 3 === 0
  )
    return "唤灵师";
  if (i === 0 && (terrain(s) + s.rank + s.wave) % 4 === 0) return "还魂师";
  return roles[i];
}
export const raid = (s: State) =>
  elite(s) && !!s.flank[3] && s.rivalTurn % 2 === 1;
export const pincer = (s: State) => raid(s) && !!s.flank[1];
export const screen = (s: State, hit: number) =>
  Math.ceil(
    hit *
      (trait(s) === "护心" && !s.rivalTurn ? 0.9 : 1) *
      (elite(s) && s.flank[2] ? 0.75 : 1) *
      (has(s, 7) ? 0.75 : 1),
  );
export function enemySupport(s: State, max: number, acting: boolean, cap = 0) {
  s.rivalTurn++;
  if (acting) {
    const support = s.flank[0] && !s.blockHeal && !s.poison && s.path !== 5;
    if (support && cap && s.rivalTurn === 2 && unitRole(s, 0) === "还魂师") {
      const fallen = s.flank.findIndex((v, i) => !v && i < s.groupSize - 1);
      if (fallen > 0) s.flank[fallen] = Math.ceil(cap * 0.35);
    }
    if (support && cap && unitRole(s, 0) === "药师") {
      const weak = s.flank.findIndex((v) => v > 0 && v < cap);
      if (weak >= 0)
        s.flank[weak] = Math.min(cap, s.flank[weak] + Math.ceil(cap * 0.08));
    }
    if (
      s.flank[0] &&
      unitRole(s, 0) === "药师" &&
      s.enemy &&
      !s.blockHeal &&
      !s.poison &&
      s.path !== 5
    )
      s.enemy = Math.min(max, s.enemy + Math.ceil(max * 0.045));
    if (s.flank[1] && s.rivalTurn % 3 === 0)
      if (unitRole(s, 1) === "唤灵师") {
        // 只补充本波已有编制内的空位。
        const i = s.flank.findIndex((v, k) => !v && k < s.groupSize - 1);
        if (i >= 0 && cap && s.rivalTurn <= 6)
          s.flank[i] = Math.ceil(cap * 0.45);
      } else s.swing = Math.min(13, s.swing + 4);
  }
  if (s.blockHeal) s.blockHeal--;
}
export function ambush(s: State, id: number, atk: number) {
  if (id === 10) s.blockHeal = 3;
  if (id === 8 && elite(s)) {
    const k = s.flank.findIndex(Boolean);
    if (k >= 0) s.flank[k] = Math.max(0, s.flank[k] - atk * 2);
  }
}
export function trait(s: State) {
  if (!elite(s)) return "";
  const pool = ["残阵"];
  if (!has(s, 6) && !has(s, 4)) pool.push("先袭");
  if (s.groupSize < 4 && !has(s, 7) && unitRole(s, 0) !== "还魂师")
    pool.push("护心");
  return pool[s.modSeed % pool.length];
}
export function coordinated(s: State, raw: number) {
  const ability = trait(s);
  if (ability === "先袭" && !s.rivalTurn) return Math.ceil(raw * 1.12);
  if (ability === "残阵" && !s.flank.some(Boolean))
    return Math.ceil(raw * 1.15);
  return raw;
}
export const roleSummary = (s: State) =>
  elite(s)
    ? "精英·" +
      trait(s) +
      (s.flank.some(Boolean)
        ? " · " +
          s.flank
            .map((_, i) => unitRole(s, i))
            .filter((_, i) => s.flank[i])
            .join(" ")
        : "")
    : "";
