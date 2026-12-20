import type { State } from "./world.ts";
import { dayAt } from "./bounties.ts";
export const invasion = () => ({
  raidTicks: 0,
  raidDay: 0,
  raidBest: 0,
  raidLast: 0,
  raidPaid: 0,
  raidRecord: 0,
});
const thresholds = [300, 1500, 5000, 15000, 30000];
export const raidTier = (n: number) => thresholds.filter((x) => n >= x).length;
export const validInvasion = (s: State) =>
  s.raidTicks <= 300 &&
  (!s.raidTicks ||
    (!!s.raidDay && s.wave === 3 && s.mode === 2 && !s.climbing && !s.trial)) &&
  s.raidBest <= s.raidRecord &&
  s.raidLast <= s.raidRecord &&
  s.raidPaid <= raidTier(s.raidLast);
export const raidDamage = (s: State) =>
  s.totals.slice(0, s.front.length).reduce((a, b) => a + b, 0);
export const raidDate = (s: State) => Math.max(s.calendar, dayAt(s.time));
export function raidStart(s: State) {
  const day = raidDate(s);
  if (day > s.raidDay) {
    s.raidBest = 0;
    s.raidDay = day;
  }
  s.raidTicks = 300;
}
export function raidEnd(s: State) {
  const score = raidDamage(s);
  s.raidPaid = Math.max(0, raidTier(score) - raidTier(s.raidBest));
  s.raidLast = score;
  s.raidRecord = Math.max(score, s.raidRecord);
  s.raidBest = Math.max(score, s.raidBest);
  s.gold += s.raidPaid * 500;
  s.dust += s.raidPaid * 12;
  s.jade += s.raidPaid;
}
export const receipt = (s: State) =>
  `世界首领 · ${s.raidLast} 伤害 · 铜 +${500 * s.raidPaid} 砂 +${12 * s.raidPaid} 玉 +${s.raidPaid}`;
export const raidPage = (s: State) => `<article><b>世界首领 · 沧海龙尊</b>
<p>限时 30 秒，累计全队对首领和援军的有效伤害。可封招打断重斩。超时、击败或力竭结算，主动撤离放弃本次奖励。消耗副本耐久。</p>
<p>单机挑战，按开战当天的北京时间结算。每跨一档得 500 铜、12 灵砂、1 灵玉。可重试，只发新增档位。</p>
<p>伤害门槛 · ${thresholds.join(" / ")}</p>
<p>今日最佳 ${s.raidDay === raidDate(s) ? s.raidBest : 0} · 历史最高 ${s.raidRecord}</p>
<p>${s.raidTicks ? "进行中 · " + raidDamage(s) + " 伤害" : s.raidLast ? receipt(s) : "暂无战果"}</p>
<button data-do="extra" data-key="bookP8RaidGo" data-i="0" ${s.raidTicks || (s.unlocked && !s.region && !s.mode && !s.trial && !s.venture) ? "" : "disabled"}>${s.raidTicks ? "撤离" : s.unlocked ? "挑战龙尊" : "过第一关解锁"}</button></article>`;
