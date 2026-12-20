import { casualties, fieldForce, injure, woundPanel } from "./casualties.ts";
import { supplyPanel } from "./provisions.ts";
import { badge, crestNames } from "./crests.ts";
import type { State } from "./world.ts";
import { available, enlist, deploy, finish } from "./surge.ts";
import {
  activeRun,
  expeditionId,
  ruleText,
  realmAt,
  weekOf,
  weekLabel,
} from "./season.ts";
import { hpScale } from "./difficulty.ts";
export { activeRun } from "./season.ts";
const emptyRun = () => ({
  runWeek: 0,
  routeSeed: 0,
  routeSteps: [0, 0, 0, 0, 0],
  crossed: 0,
});
export const expedition = () => ({
  ...emptyRun(),
  departures: 0,
  weeklyWins: 0,
  wonWeek: 0,
});

const names = ["", "松径", "驿道", "伏兵", "险峰"];
const forces = [0, 20, 30, 30, 40];
const points = [0, 1, 1, 2, 3];
function hash(x: number) {
  x = Math.imul(x ^ (x >>> 16), 0x7feb352d);
  x = Math.imul(x ^ (x >>> 15), 0x846ca68b);
  return (x ^ (x >>> 16)) >>> 0;
}
export function options(s: State, stage = s.crossed) {
  const n = hash(s.routeSeed + stage);
  return [1 + (n & 1), 3 + ((n >>> 2) & 1)];
}
export function validExpedition(s: State) {
  if (
    s.calendar > 1200000 ||
    s.wonWeek > 10000000 ||
    s.weeklyWins > s.departures ||
    !!s.weeklyWins !== !!s.wonWeek
  )
    return false;
  if (!activeRun(s))
    return (
      !s.routeSeed && !s.runWeek && !s.crossed && !s.routeSteps.some(Boolean)
    );
  return (
    s.departures > s.weeklyWins &&
    s.runWeek > 0 &&
    s.runWeek <= 10000000 &&
    s.routeSeed > 0 &&
    s.routeSeed <= 0xffffffff &&
    s.crossed < 5 &&
    s.fork <= 1 &&
    s.routeSteps.every((v, i) =>
      i < s.crossed + Number(!s.fork) ? options(s, i).includes(v) : !v,
    ) &&
    (s.fork
      ? !s.mobMax && !s.clockwise
      : s.army === forces[s.routeSteps[s.crossed]] &&
        s.mobMax ===
          Math.ceil(strength(s, s.routeSteps[s.crossed]) * hpScale[s.rank]))
  );
}
export function setOut(s: State) {
  if (!available(s) || weekOf(s) <= 0) return false;
  enlist(s, expeditionId);
  s.rations = 2;
  s.fork = 1;
  s.runWeek = weekOf(s);
  s.routeSeed =
    hash(s.seed ^ Math.imul(++s.departures, 12347) ^ s.runWeek) || 1;
  return true;
}
const strength = (s: State, k: number) =>
  [48, 80, 125, 178, 240][s.crossed] + [0, 0, 0, 28, 45][k];
export function takeRoad(s: State, k: number) {
  if (!activeRun(s) || !s.fork || !options(s).includes(k)) return false;
  s.routeSteps[s.crossed] = k;
  s.fork = 0;
  deploy(s, forces[k], strength(s, k));
  return true;
}
export const bountyPoints = (s: State) =>
  s.routeSteps.slice(0, s.crossed).reduce((a, k) => a + points[k], 0);
export function evacLoot(s: State) {
  const points = bountyPoints(s);
  return { gold: points * 30 * (1 + s.rank), dust: points };
}
export function withdrawal(s: State) {
  const rewards = evacLoot(s);
  return "撤离 · 带回 " + rewards.gold + " 铜、" + rewards.dust + " 灵砂";
}
export function clearedRoad(s: State) {
  if (s.routeSteps[s.crossed] === 2) s.rations++;
  injure(s, Math.max(0, s.routeSteps[s.crossed] - 2));
  s.lineHit = false;
  if (++s.crossed === 5) {
    const first = s.wonWeek < s.runWeek;
    s.wonWeek = Math.max(s.wonWeek, s.runWeek);
    s.weeklyWins++;
    s.crestsWon[s.runWeek % 4] = 1;
    finish(s, 1, {
      gold: bountyPoints(s) * 60 * (s.rank + 1),
      dust: bountyPoints(s) * 2,
      jade: first ? 5 : 0,
    });
    return;
  }
  s.army = s.mobMax = s.clockwise = 0;
  s.march.fill(0);
  s.fork = 1;
}
export function clearRun(s: State) {
  s.fork = 0;
  s.rations = 0;
  Object.assign(s, emptyRun(), casualties());
}
export function departButton(s: State) {
  const id = weekOf(s) % 4;
  return `<p>${badge(id)}限定背饰 · ${crestNames[id]} · ${s.crestsWon[id] ? "已解锁" : "通关后在衣阁佩戴"}</p><p>五关择路 · 出发锁定本周秘境和队伍。每点战功通关得 ${60 * (1 + s.rank)} 铜、2 灵砂。首通另得 5 灵玉 · ${s.wonWeek >= weekOf(s) ? "本周已领" : "本周未领"}</p>
 <button data-do="extra" data-key="weeklyStart" data-section="adventures" ${available(s) && weekOf(s) > 0 ? "" : "disabled"}>开启远征</button> <button data-do="extra" data-key="weeklyLog" data-section="weeklyLog">远征战册</button>`;
}
export function camp(s: State) {
  return `<div class="weekCamp"><h2>${realmAt(s.runWeek).name} · ${s.crossed + 1}/5</h2>
 <p>${ruleText(s.runWeek)}</p>
 <small>出发周 ${weekLabel(s.runWeek).slice(0, 10)}${s.paused ? " · 已暂停" : ""}</small>
 <article><b>防线 ${s.fort}/${s.fortMax} · 战功 ${bountyPoints(s)}</b><p>攻击 ${fieldForce(s)} · 护甲 ${s.armor}</p>
 ${s.routeSteps.map((k, n) => names[k] || (n === s.crossed ? "择路" : "？")).join(" → ")}${woundPanel(s)}</article>
 ${supplyPanel(s)}
 ${options(s)
   .map(
     (k) =>
       `<button class="fork" data-do="extra" data-key="weeklyRoad" data-i="${k}"><b>${names[k]} · ${forces[k]} 敌</b><small>强度 ${strength(s, k)} · 战功 +${points[k]}${k === 2 ? " · 补给 +1" : k > 2 ? " · 伤势 +" + (k - 2) : ""}</small></button>`,
   )
   .join("")}
 <button data-do='extra' data-key='weeklyExit' data-i='0'>${withdrawal(s)}</button>
 <p>撤离带回已过关收益的一半，失守无收益。出战后自动推进至下一次择路，关闭后可从战场继续。</p></div>`;
}
