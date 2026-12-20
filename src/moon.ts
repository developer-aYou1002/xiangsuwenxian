import type { State } from "./world.ts";
import { night, until } from "./climate.ts";
export const moon = () => ({ nightRun: 0, lastMoon: 0, moonWins: 0 });
const date = (s: State) => Math.floor(s.elapsedTicks / 3600) + 1;
export const validMoon = (s: State) =>
  s.lastMoon <= date(s) &&
  s.moonWins <= s.lastMoon &&
  !!s.lastMoon === !!s.moonWins &&
  (!s.nightRun ||
    (s.mode === 1 &&
      s.wave === 3 &&
      s.nightRun > s.lastMoon &&
      s.nightRun <= date(s) &&
      !s.trial));
export const canHunt = (s: State) =>
  night(s) &&
  date(s) > s.lastMoon &&
  !!s.unlocked &&
  !s.region &&
  !s.mode &&
  !s.venture &&
  !s.trial;
export function moonStart(s: State) {
  s.nightRun = date(s);
}
export function moonLoot(s: State) {
  s.lastMoon = s.nightRun;
  s.moonWins++;
  s.jade += 3;
  s.timber += 8;
  s.dust += 25;
  return "夜魇 · 灵玉 +3 灵木 +8 灵砂 +25";
}
export const moonPage = (
  s: State,
) => `<article><b>${night(s) || s.nightRun || s.moonWins ? "月蚀夜魇" : "隐藏首领 · 夜间现身"} · 击败 ${s.moonWins} 次</b>
<p>过第一关后，在主线入夜时追猎。夜魇每第三回合反击增强 50%，可打断。每夜胜利一次，天明后可打完。撤离或失败可在夜内重试。</p>
<p>额外奖励 · 灵玉 3、灵木 8、灵砂 25</p>
<p>${night(s) ? until(s, 1800) + " 秒后天明" : until(s, 1800) + " 秒后入夜"}</p>
<button data-do="extra" data-key="lifeHunt" data-i="0" ${s.nightRun || canHunt(s) ? "" : "disabled"}>${s.nightRun ? "撤离" : !night(s) ? "等待入夜" : s.lastMoon === date(s) ? "今夜已平定" : canHunt(s) ? "追猎夜魇" : "过首关后返回主线"}</button></article>`;
