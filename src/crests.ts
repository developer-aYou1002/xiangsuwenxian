import type { State } from "./world.ts";
import { realmsOfWeek } from "./season.ts";
export const crests = () => ({ crestsWon: [0, 0, 0, 0], wornCrest: 0 });
export const crestNames = ["听竹", "流火", "冰魄", "望舒"];
export const validCrests = (s: State) =>
  s.crestsWon.every((v) => v <= 1) &&
  s.crestsWon.reduce((a, b) => a + b, 0) <= s.weeklyWins &&
  (!s.wornCrest || s.crestsWon[s.wornCrest - 1] === 1);
export function wearCrest(s: State, i: number) {
  if (!Number.isInteger(i) || i < 0 || i > 4 || (i && !s.crestsWon[i - 1]))
    return false;
  s.wornCrest = i;
  return true;
}
export const badge = (i: number) =>
  `<i class="crestIcon" style="background-position:${(100 * i) / 3}% 0"></i>`;
export function crestPanel(s: State) {
  return `<h3>远征背饰</h3><p>通关对应轮换秘境后永久解锁，仅改变外观。</p>
 <div class="crestRack">${crestNames.map((name, i) => `<button data-do="extra" data-key="wearCrest" data-i="${i + 1}" ${s.crestsWon[i] && s.wornCrest !== i + 1 ? "" : "disabled"}>${badge(i)}${name}<small>${s.wornCrest === i + 1 ? "已佩戴" : s.crestsWon[i] ? "佩戴" : realmsOfWeek[i].name}</small></button>`).join("")}</div>
 <button data-do="extra" data-key="wearCrest" data-i="0" ${s.wornCrest ? "" : "disabled"}>卸下远征背饰</button>`;
}
