import { activeRun } from "./season.ts";
import type { State } from "./world.ts";
import { harmTotal } from "./casualties.ts";
export const provisions = () => ({ rations: 0 });
export const validProvisions = (s: State) =>
  activeRun(s)
    ? s.rations <=
      2 + s.routeSteps.slice(0, s.crossed).filter((n) => n === 2).length
    : !s.rations;
export function usePack(s: State, i: number) {
  if (!activeRun(s) || !s.fork || !s.rations) return false;
  if (i === 0 && s.fort < s.fortMax)
    s.fort = Math.min(s.fortMax, s.fort + Math.ceil(s.fortMax * 0.35));
  else if (i === 1 && harmTotal(s)) {
    for (let j = 0; j < 2 && harmTotal(s); j++)
      s.injuries[s.injuries.indexOf(Math.max(...s.injuries))]--;
  } else if (i === 2 && (s.blast || s.freeze)) s.blast = s.freeze = 0;
  else return false;
  s.rations--;
  return true;
}
export function supplyPanel(s: State) {
  const names = ["修复35%", "疗伤两层", "清冷却"];
  const allowed = [s.fort < s.fortMax, harmTotal(s), s.blast || s.freeze];
  return `<p>补给 × ${s.rations} · 每项耗一份</p><div class="actions">${names.map((name, i) => `<button data-do="extra" data-key="weeklyUse" data-i="${i}" ${s.rations && allowed[i] ? "" : "disabled"}>${name}</button>`).join("")}</div>`;
}
