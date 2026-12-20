import { activeRun } from "./season.ts";
import type { State } from "./world.ts";
import { realmAt, weekLabel } from "./season.ts";
import { tiers } from "./difficulty.ts";
const entries = 10,
  columns = 9;
export const journal = () => ({
  expeditionTime: 0,
  bestMerit: 0,
  swiftest: 0,
  runLog: Array<number>(entries * columns).fill(0),
});
function rows(s: State) {
  return Array.from({ length: entries }, (_, k) =>
    s.runLog.slice(k * columns, (k + 1) * columns),
  );
}
export function validJournal(s: State) {
  if (
    (!activeRun(s) && s.expeditionTime) ||
    s.bestMerit > 75 ||
    (!s.weeklyWins && (s.bestMerit || s.swiftest))
  )
    return false;
  let count = 0;
  for (const row of rows(s)) {
    const [week, rank, passed, result, points, ticks, gold, dust, jade] = row;
    if (!week) {
      if (row.some(Boolean)) return false;
      continue;
    }
    if (
      s.runLog[count * columns] === 0 ||
      week > 10000000 ||
      rank > 4 ||
      result < 1 ||
      result > 3 ||
      passed > 5 ||
      (result === 1) !== (passed === 5) ||
      points < passed ||
      points > passed * 3 ||
      ticks < passed
    )
      return false;
    const loot = result === 1 ? 2 : result === 3 ? 1 : 0;
    if (
      gold !== 30 * points * loot * (rank + 1) ||
      dust !== points * loot ||
      (jade !== 0 && !(jade === 5 && result === 1))
    )
      return false;
    count++;
  }
  return count <= s.departures;
}
export function recordRun(s: State, result: number, points: number) {
  const t = s.expeditionTime;
  if (result === 1) {
    s.bestMerit = Math.max(s.bestMerit, points * (1 + s.rank));
    s.swiftest = Math.min(s.swiftest || t, t);
  }
  s.runLog.copyWithin(columns, 0, -columns);
  s.runLog.splice(
    0,
    columns,
    s.runWeek,
    s.rank,
    s.crossed,
    result,
    points,
    t,
    s.prize,
    s.spoils[0],
    s.spoils[2],
  );
  s.expeditionTime = 0;
}
export function journalPage(s: State) {
  const runs = rows(s).filter((row) => row[0]);
  return `<h2>远征战册</h2><p>累计出发 ${s.departures} 次 · 通关 ${s.weeklyWins} 次</p>
 <p>${s.swiftest ? "最快通关 " + (s.swiftest / 10).toFixed(1) + " 秒 · 最高积分 " + s.bestMerit : "完成五关后记录最快通关和最高积分"}。只计作战时间，通关积分为战功乘难度档次（普通 1 至天劫 5）。</p>
 <button data-do="extra" data-section="adventures" data-key="adventures">返回山海试炼</button>
 <h3>最近十次结算</h3>${
   runs
     .map(
       ([
         w,
         r,
         n,
         v,
         p,
         t,
         g,
         d,
         j,
       ]) => `<article><b>${realmAt(w).name} · ${tiers[r]} · ${["", "通关", "失守", "撤离"][v]}</b>
 <p>${weekLabel(w)}<br>攻克 ${n}/5 关 · 战功 ${p} · ${(t / 10).toFixed(1)} 秒</p>
 <small>铜钱 +${g} · 灵砂 +${d}${j ? " · 首通灵玉 +" + j : ""}</small></article>`,
     )
     .join("") || "<p>暂无已结算的远征。</p>"
 }`;
}
