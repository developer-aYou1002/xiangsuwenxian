import type { State } from "./world.ts";
import { dayAt } from "./bounties.ts";
export const expeditionId = 8;
export const activeRun = (s: State) => s.venture === expeditionId;
export const realmsOfWeek = [
  { name: "竹海迷渡", scene: 0, foes: [0, 1, 3] },
  { name: "赤焰关", scene: 4, foes: [5, 1, 7] },
  { name: "雪岭天门", scene: 7, foes: [6, 4, 3] },
  { name: "夜潮古城", scene: 9, foes: [2, 6, 7] },
];
// 1970 年元旦是周四。周一为周首，与每日悬赏共用北京时间日序。
export const weekOf = (s: State) =>
  Math.floor((Math.max(s.calendar, dayAt(s.time)) + 3) / 7);
export const realmAt = (week: number) =>
  realmsOfWeek[week % realmsOfWeek.length];
export function weekLabel(week: number) {
  const date = (day: number) =>
    new Date(day * 86400000).toISOString().slice(0, 10);
  return date(week * 7 - 3) + " 至 " + date(week * 7 + 3);
}
export function schedule(s: State) {
  const week = weekOf(s),
    realm = realmAt(week);
  return `<article class="season"><div class="weekScene" style="background-position:${(realm.scene % 2) * 100}% ${Math.floor(realm.scene / 2) * 25}%"></div>
 <b>周常远征 · ${realm.name}</b><p>${weekLabel(week)} · 北京时间周一零点轮换</p>
 <p>${ruleText(week)}</p>
 <details><summary>查看后三周秘境</summary>${[1, 2, 3].map((n) => `<p>${weekLabel(week + n)} · ${realmAt(week + n).name} · ${edicts[(week + n) % 4][0]}</p>`).join("")}</details></article>`;
}
export const edicts = [
  ["疾风", "两翼敌军每步多前进 2 格，留寒潮拦截。"],
  ["地火", "每 3 秒灼烧防线 4%，寒潮冻结时免疫。"],
  ["冰甲", "未冻结的敌人减伤 25%，寒潮期间可破甲。"],
  ["回魂", "每 2 秒存活敌人回复 8% 气血，剑雨期间中止。"],
];
export const decree = (s: State) => (activeRun(s) ? s.runWeek % 4 : -1);
export const ruleText = (week: number) => edicts[week % 4].join(" · ");
export function realmPulse(s: State) {
  if (decree(s) === 1 && s.clockwise % 30 === 0 && s.freeze <= 58)
    return Math.ceil(s.fortMax * 0.04);
  if (decree(s) === 3 && s.clockwise % 20 === 0 && s.blast < 56) {
    const heal = Math.ceil(s.mobMax * 0.08);
    for (let i = 0; i < s.army; i++)
      if (s.swarm[i]) s.swarm[i] = Math.min(s.mobMax, s.swarm[i] + heal);
  }
  return 0;
}
export const wind = (s: State, lane: number) =>
  decree(s) === 0 && (lane === 0 || lane === 4) ? 2 : 0;
export const shell = (s: State) =>
  decree(s) === 2 && s.freeze <= 58 ? 0.75 : 1;
