import type { State } from "./world.ts";
import { yardLink } from "./yardUI.ts";
export const furnishings = () => ({
  decor: [1, 1, 0, 0, 0, 0, 0, 0],
  placedAt: [0, 0, 0, 0, 0, 0, 0, 0],
});
const pieces = ["茶案", "宫灯", "书架", "盆松", "屏风", "卧榻", "香炉", "花瓷"];
export const floorSize = (s: State) => 4 * s.houseTier;
export function validFurnishings(s: State) {
  const used = s.placedAt.filter(Boolean);
  return (
    new Set(used).size === used.length &&
    s.decor.every(
      (v, i) =>
        v <= 1 && (!s.placedAt[i] || (!!v && s.placedAt[i] <= floorSize(s))),
    )
  );
}
export const comfort = (s: State) => s.placedAt.filter(Boolean).length;
const wood = (i: number) => 1 + Math.floor(i / 2);
export function craftPiece(s: State, i: number) {
  if (
    !Number.isInteger(i) ||
    !pieces[i] ||
    s.decor[i] ||
    s.gold < 60 * wood(i) ||
    s.timber < wood(i)
  )
    return false;
  s.timber -= wood(i);
  s.gold -= 60 * wood(i);
  s.decor[i] = 1;
  return true;
}
export function arrangePiece(s: State, i: number, target: number) {
  if (
    !Number.isInteger(i) ||
    !s.decor[i] ||
    !Number.isInteger(target) ||
    target < 0 ||
    target > floorSize(s) ||
    (target && s.placedAt.includes(target))
  )
    return false;
  s.placedAt[i] = target;
  return true;
}
const icon = (i: number) =>
  `<i class="piece" style="background-position:${((i % 4) * 100) / 3}% ${Math.floor(i / 4) * 100}%"></i>`;
export function room(s: State, key: string, i: number) {
  let selected = Number(key.slice("yardRoom".length)) - 1;
  if (key === "yardRoomCraft") {
    craftPiece(s, i);
    selected = i;
  }
  if (key === "yardRoomSet") {
    arrangePiece(s, Math.floor(i / 13), i % 13);
    selected = -1;
  }
  const active = Number.isInteger(selected) && !!s.decor[selected];
  const slot = (cell: number, body: string, desc: string) =>
    `<button data-do="extra" data-key="yardRoomSet" data-section="yardRoom" data-i="${selected * 13 + cell}" aria-label="${desc}">${body}</button>`;
  const art = `<div class="roomArt"><div class="floor">${Array.from(
    { length: 12 },
    (_, n) => {
      const cell = n + 1,
        id = s.placedAt.indexOf(cell);
      if (cell > floorSize(s)) return "<span></span>";
      if (id >= 0)
        return `<button aria-label="选择${pieces[id]}" data-do="extra" data-key="yardRoom${id + 1}" data-section="yardRoom${id + 1}" class="${selected === id ? "picked" : ""}">${icon(id)}</button>`;
      return active
        ? slot(cell, "＋", "放置到第" + cell + "格")
        : "<span></span>";
    },
  ).join("")}</div></div>`;
  const controls = `<p>已布置 ${comfort(s)} / ${floorSize(s)} · ${active ? "已选" + pieces[selected] + "，点＋摆放" : "点选家具，再点室内空位。扩建每阶开放四格。"}</p>
 ${active && s.placedAt[selected] ? slot(0, "收纳" + pieces[selected], "收纳" + pieces[selected]) : ""}
 <div class="collection">${pieces
   .map((name, j) => {
     const label = icon(j) + name;
     if (s.decor[j])
       return yardLink(
         "yardRoom" + (j + 1),
         label + "<small>" + (s.placedAt[j] ? "已摆放" : "可摆放") + "</small>",
         selected === j ? "chosen" : "",
       );
     return `<button data-do="extra" data-key="yardRoomCraft" data-section="yardRoom${j + 1}" data-i="${j}" ${s.timber >= wood(j) && s.gold >= 60 * wood(j) ? "" : "disabled"}>${label}<small>制作 · ${wood(j)} 木 ${60 * wood(j)} 铜</small></button>`;
   })
   .join("")}</div>`;
  return { art, controls };
}
