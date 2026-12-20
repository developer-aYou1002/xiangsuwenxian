import { hasDark } from "./umbral.ts";
import type { State } from "./world.ts";
import { alive, allyStats, four } from "./followers.ts";
export const styles = ["均衡", "输出", "保命", "首领"];
export const spells = ["春风诀", "断法指", "斩妖诀", "烈阳劲"];
// 阈值按一成记录。每名道友有一本独立功法册和共享于本人的施法冷却。
const plans = [
  [5, 1, 2, 1],
  [0, 0, 4, 1],
  [8, 1, 2, 0],
  [4, 1, 3, 0],
];
const priorities = [
  [0, 1, 2, 3],
  [2, 3, 1, 0],
  [0, 1, 2, 3],
  [1, 2, 0, 3],
];
export const defaults = (n: number) => [
  plans[n] ?? plans[0],
  priorities[n] ?? priorities[0],
];
export const tactics = () => ({
  strategy: 0,
  medicine: 0,
  drinkAt: 3,
  drinkCD: 0,
  spellCD: four(),
  lastSpell: four(),
  rules: four().flatMap(() => plans[0]),
  order: four().flatMap(() => priorities[0]),
});
export function validTactics(s: State) {
  return (
    s.strategy <= 4 &&
    s.drinkAt <= 9 &&
    s.drinkCD <= 80 &&
    s.rules.every((v, i) => v <= [9, 1, 5, 1][i % 4]) &&
    s.spellCD.every((v, i) => {
      const row = s.order.slice(i * 4, i * 4 + 4);
      return (
        v <= 70 &&
        s.lastSpell[i] <= 4 &&
        new Set(row).size === 4 &&
        row.every((n) => n < 4)
      );
    })
  );
}
export function configure(s: State, key: string, n: number) {
  if (!Number.isInteger(n) || n < 0) return;
  if (key === "brew" && s.herbs >= 2) {
    s.herbs -= 2;
    s.medicine++;
    return;
  }
  if (key === "plan" && plans[n]) {
    s.strategy = n;
    s.rules = s.bond.flatMap(() => plans[n]);
    s.order = s.bond.flatMap(() => priorities[n]);
    s.drinkAt = [3, 2, 6, 4][n];
    return;
  }
  if (key === "drink") s.drinkAt = (s.drinkAt + 1) % 10;
  else if (key === "rule" && n < s.rules.length)
    s.rules[n] = (s.rules[n] + 1) % [10, 2, 6, 2][n % 4];
  else if (key === "first" && n < s.order.length) {
    const [skill] = s.order.splice(n, 1);
    s.order.splice(n - (n % 4), 0, skill);
  } else return;
  s.strategy = 4;
}
export function prepare(s: State, max: () => number) {
  for (let i = 0; i < s.bond.length; i++) if (s.spellCD[i]) s.spellCD[i]--;
  if (s.drinkCD) s.drinkCD--;
  if (
    s.hp &&
    s.medicine &&
    !hasDark(s, 4) &&
    !s.drinkCD &&
    s.drinkAt &&
    s.hp * 10 <= max() * s.drinkAt
  ) {
    s.totals[s.front.length] += Math.min(max() - s.hp, Math.ceil(max() * 0.35));
    s.hp = Math.min(max(), s.hp + Math.ceil(max() * 0.35));
    s.medicine--;
    s.drinkCD = 80;
  }
}
export function cast(
  s: State,
  i: number,
  max: number,
  limit: number,
  deer: boolean,
  power: number,
) {
  if (s.spellCD[i]) return 0;
  for (const spell of s.order.slice(i * 4, i * 4 + 4)) {
    const threshold = s.rules[i * 4 + spell];
    if (!threshold) continue;
    if (spell === 0) {
      const allies = s.team.filter((id) => alive(s, id)).map((id) => id - 1);
      if (
        s.hp * 10 > max * threshold &&
        !allies.some(
          (j) => s.wounds[j] * 10 >= allyStats(s, j).hp * (10 - threshold),
        )
      )
        continue;
      const heal = 8 + power;
      s.hp = Math.min(max, s.hp + heal);
      for (const j of allies) s.wounds[j] = Math.max(0, s.wounds[j] - heal);
    } else if (spell === 1) {
      const round = s.round + Number(s.phase < 7);
      if (
        s.wave !== 3 ||
        s.sealNext ||
        !(deer ? s.phaseBoss >= 2 : round % 4 === 3)
      )
        continue;
      s.sealNext = true;
    } else if (spell === 2 && (!s.enemy || s.enemy * 10 > limit * threshold))
      continue;
    s.lastSpell[i] = spell + 1;
    s.spellCD[i] = [70, 65, 45, 35][spell];
    return [0, 0, power * 3, power][spell];
  }
  return 0;
}
