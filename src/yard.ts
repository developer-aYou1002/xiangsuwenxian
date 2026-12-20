import { penArt, penPage } from "./pasture.ts";
import { guestArt, guestPage } from "./housemates.ts";
import { room, floorSize } from "./interior.ts";
import { fishFarm, pondPage, shoal } from "./pond.ts";
import { cultivate, bedsArt, bedsPage } from "./herbBeds.ts";
import type { State } from "./world.ts";
import { look } from "./journey.ts";
import { portrait } from "./portrait.ts";
import { yardLink, command } from "./yardUI.ts";
export const homestead = () => ({ houseTier: 1 });
export const validHomestead = (s: State) =>
  s.houseTier >= 1 && s.houseTier <= 3;
const names = ["", "竹溪小筑", "听松别院", "栖霞山庄"];
function cost(s: State) {
  const n = s.houseTier;
  return { gold: 300 * n * n, wood: 4 * n };
}
export function expandHouse(s: State) {
  const { gold, wood } = cost(s);
  if (s.houseTier >= 3 || s.gold < gold || s.timber < wood) return false;
  s.gold -= gold;
  s.timber -= wood;
  s.houseTier++;
  return true;
}
function building(s: State) {
  const { gold, wood } = cost(s);
  return `<h3>${names[s.houseTier]} · ${s.houseTier}/3 阶</h3>
 <p>室内开放 ${floorSize(s)} 格，已备茶案与宫灯。灵木可在山河志伐木获得，每轮需要 15 秒。</p>
 <div class="actions">${command("yardBuild", 0, s.houseTier === 3 ? "扩建已满" : "扩建 · " + gold + " 铜 " + wood + " 灵木", s.houseTier < 3 && s.gold >= gold && s.timber >= wood)}${yardLink("life", "前往山河志")}${yardLink("home", "返回洞府")}</div>`;
}
const places = [
  ["yard", "庭院"],
  ["yardRoom", "室内"],
  ["yardPond", "鱼塘"],
  ["yardBed", "药田"],
  ["yardPen", "灵兽园"],
  ["yardGuest", "道友"],
];
export function yardPage(s: State, key: string, i: number) {
  if (key === "yardBuild") expandHouse(s);
  const page = places.findIndex(
    ([route]) => key.startsWith(route) && route !== "yard",
  );
  const selected = Math.max(0, page);
  const inside = selected === 1 ? room(s, key, i) : null;
  let content: string;
  switch (places[selected][0]) {
    case "yardPond":
      fishFarm(s, key, i);
      content = pondPage(s);
      break;
    case "yardBed":
      cultivate(s, key, i);
      content = bedsPage(s);
      break;
    case "yardPen":
      content = penPage(s, key, i);
      break;
    case "yardGuest":
      content = guestPage(s, key, i);
      break;
    default:
      content = inside?.controls ?? building(s);
  }
  const scene =
    inside?.art ??
    `<div class="grounds" style="background-position:0 ${(s.houseTier - 1) * 50}%">
 ${shoal(s)}${bedsArt(s)}${penArt(s)}${guestArt(s)}<i class="faceHero ${portrait(look(s) - 1)}"></i>
 ${places.map(([route, name], j) => (j ? yardLink(route, j === 1 ? "入屋" : name, "site site" + j) : "")).join("")}</div>`;
  return `<section class="yard"><h2>溪山家园</h2>
 <p class="yardTotals">铜钱 ${s.gold}　灵木 ${s.timber}　药草 ${s.herbs}${s.paused ? " · 已暂停" : ""}</p>
 ${scene}
 <nav>${places.map(([route, name], j) => yardLink(route, name, j === selected ? "chosen" : "")).join("")}</nav>
 <div class="yardBody">${content}</div></section>`;
}
