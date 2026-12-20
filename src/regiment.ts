import type { State } from "./world.ts";
import { guildButton as button } from "./guild.ts";
export const regiment = () => ({
  corps: Array<number>(6).fill(0),
  drillLevel: Array<number>(6).fill(0),
});
export const validRegiment = (s: State) =>
  s.corps.every(
    (v, i) =>
      v <= 3 &&
      s.drillLevel[i] <= s.hall &&
      (!v ? !s.drillLevel[i] : i < s.followers && !!s.drillLevel[i]),
  );
const branches = ["未入营", "锐士", "盾卫", "工匠"];
const tuition = (s: State, i: number) => 100 * (1 + s.drillLevel[i]);
const free = (s: State, i: number) =>
  i < s.followers && !s.assignment[i] && s.venture !== 7;
export function drill(s: State, key: string, n: number) {
  if (!Number.isInteger(n) || n < 0) return false;
  if (key === "branch") {
    const i = Math.floor(n / 3),
      job = (n % 3) + 1;
    if (!free(s, i) || job === s.corps[i] || s.gold < 100) return false;
    s.gold -= 100;
    s.corps[i] = job;
    s.drillLevel[i] ||= 1;
    return true;
  }
  if (
    key !== "drill" ||
    !free(s, n) ||
    !s.corps[n] ||
    s.drillLevel[n] >= s.hall ||
    s.gold < tuition(s, n)
  )
    return false;
  s.gold -= tuition(s, n);
  s.drillLevel[n]++;
  return true;
}
export function army(s: State) {
  const totals = [0, 0, 0, 0];
  for (let i = 0; i < s.followers; i++) {
    if (s.assignment[i]) continue;
    totals[0]++;
    if (s.corps[i])
      totals[s.corps[i]] += s.drillLevel[i] + Math.floor(s.trainingDays[i] / 3);
  }
  const [count, blade, shield, engineer] = totals;
  return {
    count,
    blade,
    shield,
    engineer,
    attack: blade * 3 + engineer,
    armor: shield * 2 + engineer,
  };
}
export function school(s: State, i: number) {
  const level = s.drillLevel[i];
  return `<p>兵种 · ${branches[s.corps[i]]} ${level ? level + " 阶" : ""} · 入营或转职 100 铜，保留阶数</p>
 <div class="actions">${branches
   .slice(1)
   .map((name, j) =>
     button(
       "branch",
       3 * i + j,
       name,
       free(s, i) && s.gold >= 100 && s.corps[i] !== j + 1,
     ),
   )
   .join("")}
 ${level ? button("drill", i, level === s.hall ? "需扩建大殿" : "修习 · " + tuition(s, i) + " 铜", free(s, i) && level < s.hall && s.gold >= tuition(s, i)) : ""}</div>`;
}
