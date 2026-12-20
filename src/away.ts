import type { State } from "./world.ts";
import { grades, title } from "./loot.ts";
import { jump } from "./hub.ts";
const fields = [
  "kills",
  "deaths",
  "gold",
  "xp",
  "jade",
  "ore",
  "herbs",
  "dust",
  "essence",
  "bagged",
  "smelted",
  "serial",
  "stage",
  "level",
  "clears",
] as const;
export const snapshot = (s: State) => [
  ...fields.map((key) => s[key]),
  ...s.lootGrades,
];
const empty = () => Array<number>(fields.length + grades.length).fill(0);
export const absence = () => ({
  awaySeconds: 0,
  awayBefore: empty(),
  awayAfter: empty(),
});
export const validAbsence = (s: State) =>
  s.awaySeconds <= 28800 &&
  [s.awayBefore, s.awayAfter].every((v) => v[12] <= 11 && v[13] <= 8);
export function remember(s: State, before: number[], seconds: number) {
  if (seconds < 15) return;
  s.awaySeconds = Math.floor(seconds);
  s.awayBefore = before;
  s.awayAfter = snapshot(s);
}
export function awayPage(s: State) {
  if (!s.awaySeconds)
    return "<h2>离线战报</h2><p>离开至少 15 秒且未暂停时，记录最近一次离线结算。最多 8 小时。</p>";
  const a = s.awayAfter,
    b = s.awayBefore;
  const diff = (i: number) => a[i] - b[i];
  const kept = s.bag
    .filter((g) => g.id > b[11] && g.id <= a[11])
    .sort((x, y) => y.grade - x.grade);
  return `<h2>离线战报</h2><b>最近结算 ${s.awaySeconds} 秒 · 击败 ${diff(0)} · 败退 ${diff(1)}</b>
 <p>主线第 ${b[12] + 1} → ${a[12] + 1} 关 · 通关 +${diff(14)} · 大境界提升 ${diff(13)}</p>
 <article><b>资源净变动</b><p>${["铜钱", "修为", "灵玉", "玄铁", "药草", "灵砂", "界源"].map((v, i) => v + " " + (diff(i + 2) >= 0 ? "+" : "") + diff(i + 2)).join("　")}</p></article>
 <article><b>掉落时入袋 ${diff(9)} · 直接分解 ${diff(10)}</b><p>${
   grades
     .map((v, i) =>
       diff(i + fields.length) ? v + " ×" + diff(i + fields.length) : "",
     )
     .filter(Boolean)
     .join("　") || "无灵装掉落"
 }</p>
 <p>这批装备目前仍在行囊的有 ${kept.length} 件，最多列出五件。</p>${kept
   .slice(0, 5)
   .map((g) => "<p>" + title(g) + "</p>")
   .join("")}${jump("stash", "查看行囊")}</article>`;
}
