import type { State } from "./world.ts";
import { guildButton as button } from "./guild.ts";
import { army } from "./regiment.ts";
export const rivals = ["松风阁", "玄铁堡", "赤霄门", "北辰宫"];
export const towns = [
  "青竹渡",
  "白石坡",
  "松溪关",
  "铸剑坞",
  "朱雀台",
  "星落城",
];
export const origin = [5, 5, 1, 2, 3, 4];
const goods = ["药草", "玄铁", "铜钱", "玄铁", "药草", "铜钱"];
const base = [3, 2, 150, 4, 6, 300];
export const fiefs = () => ({
  lords: [...origin],
  walls: [0, 0, 1, 1, 2, 3],
  taxStart: Array<number>(6).fill(0),
});
export const validFiefs = (s: State) =>
  s.lords.every((v, i) =>
    v === 0
      ? !!s.hall &&
        s.walls[i] >= 1 &&
        s.walls[i] <= 3 &&
        s.taxStart[i] <= s.elapsedTicks
      : v === origin[i] && s.walls[i] === fiefs().walls[i] && !s.taxStart[i],
  );
export function take(s: State, i: number) {
  s.lords[i] = 0;
  s.taxStart[i] = s.elapsedTicks;
  s.walls[i] = 1;
}
const due = (s: State, i: number) =>
  Math.min(8, Math.floor((s.elapsedTicks - s.taxStart[i]) / 600));
const value = (s: State, i: number) => base[i] * s.walls[i];
function collect(s: State, i: number) {
  const amount = due(s, i) * value(s, i);
  if (!amount) return false;
  if (goods[i] === "药草") s.herbs += amount;
  else if (goods[i] === "玄铁") s.ore += amount;
  else s.gold += amount;
  s.taxStart[i] = s.elapsedTicks - ((s.elapsedTicks - s.taxStart[i]) % 600);
  return true;
}
export function govern(s: State, key: string, i: number) {
  if (!Number.isInteger(i) || i < 0 || i >= towns.length || !s.hall)
    return false;
  if (
    key === "settle" &&
    s.lords[i] === 5 &&
    s.gold >= 120 &&
    army(s).count &&
    s.venture !== 7
  ) {
    s.gold -= 120;
    take(s, i);
    return true;
  }
  if (s.lords[i]) return false;
  if (key === "tax") return collect(s, i);
  const cost = s.walls[i] * 4;
  if (key !== "fortify" || s.walls[i] >= 3 || s.ore < cost) return false;
  collect(s, i);
  s.ore -= cost;
  s.walls[i]++;
  s.taxStart[i] = s.elapsedTicks;
  return true;
}
export function territory(s: State, front: (s: State, i: number) => string) {
  return `<h3>山河沙盘 · 已占 ${s.lords.filter((v) => !v).length}/6</h3>
 <p>玄铁 ${s.ore} · 留守弟子 ${army(s).count} 人。拓荒需一名空闲弟子。每 60 秒积一份税，最多八份。筑防自动收税并重新计时。</p>
 <div class="warMap">${towns
   .map((name, i) => {
     const id = s.lords[i],
       level = s.walls[i];
     const owner = id === 5 ? "荒地" : id ? rivals[id - 1] : "本宗";
     const fee = level * 4;
     return `<article class="land${id}"><div class="landArt" style="background-position:${(i % 2) * 100}% ${Math.floor(i / 2) * 25}%"></div><b>${name}</b><p>${owner} · 城防 ${level}</p><p>${goods[i]} × ${base[i] * Math.max(1, level)} / 分</p>
 ${id === 5 ? button("settle", i, "拓荒 · 120 铜", s.gold >= 120 && !s.marchOn && !!army(s).count && s.venture !== 7) : id ? front(s, i) : front(s, i) + button("tax", i, due(s, i) ? "征收 " + due(s, i) * value(s, i) + goods[i] : Math.ceil((600 - s.elapsedTicks + s.taxStart[i]) / 10) + " 秒后可收", !!due(s, i)) + button("fortify", i, level === 3 ? "城防已满" : "筑防 · " + fee + " 铁", level < 3 && s.ore >= fee)}</article>`;
   })
   .join("")}</div>`;
}
