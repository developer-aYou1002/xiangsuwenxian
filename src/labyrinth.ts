import { activeRun } from "./season.ts";
import { layout, arrange, bounty, board } from "./layout.ts";
import type { State } from "./world.ts";
import { available, deploy, enlist, finish } from "./surge.ts";
const path = () => ({
  fork: 0,
  leg: 0,
  purse: 0,
  cache: 0,
  blessings: [0, 0, 0],
  trail: [0, 0, 0],
});
export const labyrinth = () => ({ ...path(), inscriptions: 0, delves: 0 });
export function validLabyrinth(s: State) {
  if (s.venture !== 6)
    return (
      (!s.fork || activeRun(s)) &&
      !s.leg &&
      !s.purse &&
      !s.cache &&
      !s.trail.some(Boolean) &&
      !s.blessings.some(Boolean)
    );
  return (
    s.leg < 3 &&
    s.fork <= 3 &&
    (s.fork !== 2 || s.trail[s.leg] === 1) &&
    s.trail.every(
      (v, i) =>
        v <= 4 && (i < s.leg ? !!v : i > s.leg || s.fork === 1 ? !v : !!v),
    ) &&
    s.blessings.reduce((a, b) => a + b) === s.leg + Number(!s.fork)
  );
}
const nodes = ["", "行商", "宝箱", "古碑遗迹", "松泉休整"];
const descriptions = [
  "",
  "花秘钱换取本局增益",
  "开启后秘钱 +35，携出 3 玄铁",
  "献祭两成防线，额外获得 1 枚道印",
  "恢复四成防线并清空冷却",
];
const roads = [
  [1, 2],
  [3, 4],
  [1, 3],
];
const offers = ["锋刃 · 攻击 +25%", "坚壁 · 防线 +30%", "灵甲 · 护甲 +8"];
const shop = ["灵药 · 回复 50%", "磨剑 · 攻击 +18%", "留钱赶路"];
export function depart(s: State) {
  if (!available(s)) return false;
  enlist(s, 6);
  s.fork = 1;
  s.purse = 40;
  return true;
}
function heal(s: State, ratio: number) {
  s.fort = Math.min(s.fortMax, s.fort + Math.ceil(s.fortMax * ratio));
}
export function chooseNode(s: State, key: string, i: number) {
  if (s.venture !== 6 || !Number.isInteger(i)) return false;
  if (s.fork === 1 && key === "node" && roads[s.leg].includes(i)) {
    const tax = Math.ceil(s.fortMax / 5);
    if (i === 3 && s.fort <= tax) return false;
    s.trail[s.leg] = i;
    if (i === 2) {
      s.purse += 35;
      s.cache += 3;
    }
    if (i === 3) s.fort -= tax;
    if (i === 4) {
      heal(s, 0.4);
      s.blast = s.freeze = 0;
    }
    s.fork = i === 1 ? 2 : 3;
    return true;
  }
  if (s.fork === 2 && key === "barter" && shop[i]) {
    const price = [20, 35, 0][i];
    if (s.purse < price) return false;
    s.purse -= price;
    if (!i) heal(s, 0.5);
    if (i === 1) s.force += Math.ceil(s.force * 0.18);
    s.fork = 3;
    return true;
  }
  if (arrange(s, key, i)) return true;
  if (s.fork === 3 && key === "boon" && offers[i]) {
    s.blessings[i]++;
    if (!i) s.force += Math.ceil(s.force * 0.25);
    if (i === 1) {
      const n = Math.ceil(s.fortMax * 0.3);
      s.fortMax += n;
      s.fort += n;
    }
    if (i === 2) s.armor += 8;
    s.fork = 0;
    deploy(s, 20 + s.leg * 10, [55, 118, 218][s.leg]);
    return true;
  }
  return false;
}
export function nextLeg(s: State) {
  s.purse += 25 + bounty(s);
  Object.assign(s, layout());
  if (++s.leg === 3) {
    s.delves++;
    const marks = 1 + s.trail.filter((n) => n === 3).length;
    finish(s, 1, {
      gold: s.purse * 2,
      ore: s.cache,
      inscriptions: marks,
      dust: marks * 5,
    });
    return;
  }
  s.army = s.mobMax = 0;
  s.march.fill(0);
  s.fork = 1;
}
export function clearPath(s: State) {
  Object.assign(s, path(), layout());
}
function card(key: string, i: number, name: string, desc: string, ok = true) {
  return `<button class="fork" data-do="extra" data-key="${key}" data-i="${i}" ${ok ? "" : "disabled"}><b>${name}</b><small>${desc}</small></button>`;
}
export function crossroads(s: State) {
  const choices =
    s.fork === 1
      ? roads[s.leg].map((i) =>
          card(
            "node",
            i,
            nodes[i],
            descriptions[i],
            i !== 3 || s.fort > Math.ceil(s.fortMax / 5),
          ),
        )
      : s.fork === 2
        ? shop.map((v, i) =>
            card(
              "barter",
              i,
              v,
              [20, 35, 0][i] + " 秘钱",
              s.purse >= [20, 35, 0][i],
            ),
          )
        : offers.map((v, i) =>
            card("boon", i, v, "已选 " + s.blessings[i] + " 次 · 仅本局叠加"),
          );
  return `<h2>浮屿秘境 · 第 ${s.leg + 1} 岛</h2><p>${s.trail.map((v, i) => nodes[v] || ["初渡", "回峰", "天门"][i]).join(" → ")}</p>
 <article>防线 ${s.fort}/${s.fortMax} · 攻 ${s.force} · 甲 ${s.armor}<p>秘钱 ${s.purse} · 玄铁 ${s.cache} · 道印 ${1 + s.trail.filter((v) => v === 3).length}</p></article>
 ${s.fork === 3 ? board(s) : ""}<h3>${["", "择路", "行商 · 选购一次", "临时祝福 · 三选一"][s.fork]}</h3>
 ${choices.join("")}<p>战胜三岛才可带出宝物，剩余秘钱按两倍折为铜钱。关闭后可从山海试炼继续。</p>`;
}
