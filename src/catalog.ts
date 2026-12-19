import { price } from "./fragments.ts";
import { tiers } from "./difficulty.ts";
import { explore } from "./world.ts";
import type { State } from "./world.ts";
import { patterns, slotAt } from "./relicBook.ts";
import { lands, openLand } from "./atlas.ts";
import { lords } from "./landlords.ts";
import {
  capacity,
  setText,
  parts,
  bonuses,
  mainStat,
  effects,
} from "./loot.ts";
export function track(s: State, i: number) {
  if (
    !Number.isInteger(i) ||
    i < 0 ||
    i >= s.collected.length ||
    s.venture ||
    s.trial ||
    s.mode
  )
    return false;
  if (i >= 30 && Math.floor(i / 3) - 8 !== s.rank) return false;
  const area = i < 30 ? Math.floor(i / 3) : Math.max(0, s.region - 1);
  if (s.region !== area + 1 && !explore(s, area)) return false;
  s.target = s.target === i + 1 ? 0 : i + 1;
  return true;
}
const available = (s: State, n: number) =>
  n < 10 ? openLand(s, n) : n - 8 === s.rank;
function entry(s: State, i: number) {
  const n = Math.floor(i / 3),
    slot = slotAt(i);
  const canStart = available(s, n) && !s.mode && !s.trial && !s.venture;
  const ready = s.shards[i] >= price(i);
  return `<div class="relic-row ${s.target === i + 1 ? "following" : ""}"><span>${patterns[n]}${parts[slot]} · ${s.collected[i] ? "已集" : "未集"}<small>${bonuses[mainStat[slot]]} +${n < 10 ? 2 : 3} 起</small></span>
 <button data-do="extra" data-key="track" data-i="${i}" ${canStart ? "" : "disabled"}>${s.target === i + 1 ? "停止" : "追踪"}</button>
 <button data-do="extra" data-key="exchange" data-i="${i}" ${ready && s.bag.length < capacity ? "" : "disabled"}>${ready && s.bag.length === capacity ? "满包" : "兑换"} ${s.shards[i]}/${price(i)}</button></div>`;
}
function group(s: State, n: number) {
  const name =
    n < 10 ? lands[n] + " · " + lords[n][0] : tiers[n - 8] + "限定 · 十地首领";
  const status = available(s, n)
    ? "已开放"
    : n < 10
      ? "需通关" + lands[n - 1]
      : "战法切换难度";
  const portrait =
    n < 10
      ? `<i class="lord-icon" style="background-position:${((n % 2) * 4 * 100) / 7}% ${Math.floor(n / 2) * 25}%"></i>`
      : "";
  return `<article>${portrait}<b>${name}</b>　${status}<p>${patterns[n]} · ${effects[n + 5]}</p><p>套装追加 · ${setText(n + 5)}</p>${[0, 1, 2].map((j) => entry(s, n * 3 + j)).join("")}</article>`;
}
export function catalog(s: State) {
  const order = patterns.map((_, i) => i);
  if (s.target)
    order.unshift(...order.splice(Math.floor((s.target - 1) / 3), 1));
  return (
    `<h2>首领图鉴 · ${s.collected.reduce((a, b) => a + b, 0)}/${s.collected.length}</h2>
<p>未刷到目标时获得专属残片，追踪目标入囊自动锁定。</p>
${s.bag.length === capacity ? "<p>行囊已满，兑换前请腾出一格。</p>" : ""}
<details><summary>掉率与追踪规则</summary><p>十地首领有 30% 概率掉落当地专属灵装，法器起。噩梦、地狱和天劫另有 15% 概率掉落当前难度限定系列，仙器起。同套三件等概率，附加词条随机。入囊永久点亮。</p>
<p>追踪后循环挑战，停止后恢复原推进设置。每次未获目标积 1 片，满包未能入囊也计入。兑换成品自动锁定。</p></details>` +
    order.map((n) => group(s, n)).join("")
  );
}
