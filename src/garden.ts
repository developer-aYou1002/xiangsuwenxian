import type { State } from "./world.ts";
import { guildButton as button } from "./guild.ts";
const five = (): number[] => Array(5).fill(0);
export const garden = () => ({
  crop: five(),
  ripe: five(),
  lotus: 0,
  batch: 0,
  brewedAt: 0,
  elixirPower: 0,
});
const seeds = ["青灵草", "赤心莲"];
const grow = [30, 75],
  prices = [15, 40];
const recipes = ["回春丹 ×5", "聚气丹 · 修为 +300", "破军丹 · 永久攻击 +1"];
const herbCost = [6, 4, 12],
  lotusCost = [0, 2, 4],
  seconds = [20, 40, 60];
const plots = (s: State) => (s.hall ? Math.min(5, s.hall + 1) : 0);
export function validGarden(s: State) {
  return (
    s.crop.every((c, i) =>
      c
        ? c <= 2 &&
          i < plots(s) &&
          s.ripe[i] > 0 &&
          s.ripe[i] <= s.elapsedTicks + grow[c - 1] * 10
        : !s.ripe[i],
    ) &&
    s.elixirPower <= 12 &&
    (!!s.hall || (!s.lotus && !s.elixirPower && !s.batch)) &&
    (s.batch
      ? s.batch <= 3 &&
        s.brewedAt > 0 &&
        s.brewedAt <= s.elapsedTicks + seconds[s.batch - 1] * 10 &&
        (s.batch !== 3 || s.elixirPower < 12)
      : !s.brewedAt)
  );
}
const canBrew = (s: State, k: number) =>
  !!recipes[k] &&
  !s.batch &&
  s.herbs >= herbCost[k] &&
  s.lotus >= lotusCost[k] &&
  (k !== 2 || s.elixirPower < 12);
export function tend(s: State, key: string, i: number) {
  if (!s.hall || !Number.isInteger(i) || i < 0) return false;
  if (key === "plant") {
    const id = Math.floor(i / 2),
      k = i % 2;
    if (id >= plots(s) || s.crop[id] || s.gold < prices[k]) return false;
    s.gold -= prices[k];
    s.crop[id] = k + 1;
    s.ripe[id] = s.elapsedTicks + 10 * grow[k];
    return true;
  }
  if (key === "pick" && s.crop[i] && s.ripe[i] <= s.elapsedTicks) {
    if (s.crop[i] === 1) s.herbs += 8;
    else s.lotus += 2;
    s.crop[i] = s.ripe[i] = 0;
    return true;
  }
  if (key === "mix" && canBrew(s, i)) {
    s.herbs -= herbCost[i];
    s.lotus -= lotusCost[i];
    s.batch = i + 1;
    s.brewedAt = s.elapsedTicks + 10 * seconds[i];
    return true;
  }
  if (key === "bottle" && s.batch && s.elapsedTicks >= s.brewedAt) {
    if (s.batch === 1) s.medicine += 5;
    if (s.batch === 2) s.xp += 300;
    if (s.batch === 3) s.elixirPower++;
    s.batch = s.brewedAt = 0;
    s.renown++;
    return true;
  }
  return false;
}
export function production(s: State) {
  const left = (v: number) => Math.max(0, Math.ceil((v - s.elapsedTicks) / 10)),
    wait = left(s.brewedAt);
  return `<p>铜钱 ${s.gold} · 药草 ${s.herbs} · 赤心莲 ${s.lotus} · 回春丹 ${s.medicine}</p>
 <article><b>灵田 · ${plots(s)} 块</b><p>青灵草 30 秒收 8 药草，赤心莲 75 秒收 2 朵。大殿扩至四级可开满五块。</p>
 ${s.crop
   .slice(0, plots(s))
   .map(
     (v, i) =>
       `<div class="actions">田 ${i + 1} ${v ? button("pick", i, seeds[v - 1] + " · " + (left(s.ripe[i]) ? left(s.ripe[i]) + " 秒" : "收获"), !left(s.ripe[i])) : seeds.map((n, j) => button("plant", 2 * i + j, n + " " + prices[j] + "铜", s.gold >= prices[j])).join("")}</div>`,
   )
   .join("")}</article>
 <article><b>炼丹房 · 破军加攻 ${s.elixirPower}/12</b><p>出炉后收丹生效，声望 +1。回春丹可在「道友 → 自动战斗」设置自动服用。</p>
 ${s.batch ? button("bottle", 0, recipes[s.batch - 1] + " · " + (wait ? wait + " 秒" : "收丹"), !wait) : recipes.map((r, k) => `<div class="actions">${button("mix", k, r, canBrew(s, k))}<small>${herbCost[k]} 草 · ${lotusCost[k]} 莲 · ${seconds[k]} 秒</small></div>`).join("")}</article>`;
}
