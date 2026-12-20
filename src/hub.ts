import type { State } from "./world.ts";
export const sections = [
  [
    "修行",
    "road 境界谱",
    "paths 流派",
    "arts 藏经阁",
    "creation 自创功法",
    "looks 衣阁",
  ],
  [
    "同行",
    "team 道友",
    "heartList 情缘簿",
    "beasts 灵兽",
    "treasures 本命法宝",
    "missions 派遣",
  ],
  [
    "战斗",
    "war 战法",
    "tactics 自动战斗",
    "summary 队伍战报",
    "studyLog 复盘",
    "adventures 山海试炼",
  ],
  [
    "游历",
    "atlas 十地地图",
    "cross 跨界探索",
    "town 洛水城",
    "life 山河志",
    "chronicle 问仙录",
  ],
  [
    "经营",
    "stash 行囊",
    "catalog 首领图鉴",
    "home 洞府",
    "guild 宗门",
    "yard 家园",
  ],
];
const links = sections.flatMap((group) => group.slice(1));
export const shortcuts = () => ({ pins: 0 });
export const favorites = (s: State) =>
  links.filter((_, i) => s.pins & (1 << i));
export const validPins = (s: State) =>
  s.pins < 2 ** links.length && favorites(s).length <= 3;
export function pin(s: State, i: number) {
  if (!Number.isInteger(i) || !links[i]) return false;
  const bit = 1 << i;
  if (!(s.pins & bit) && favorites(s).length >= 3) return false;
  s.pins ^= bit;
  return true;
}
export const jump = (key: string, label: string, i = 0) =>
  `<button data-do="extra" data-key="${key}" data-section="${key}" data-i="${i}">${label}</button>`;
function destination(link: string) {
  const [key, title] = link.split(" ");
  return jump(key, title);
}
export const favoritesBar = (s: State) =>
  favorites(s).map(destination).join("");
export function directory(s: State) {
  const saved = favorites(s);
  return (
    "<h2>问仙导航</h2><button data-do=batch>批量操作</button><button data-do=away>离线战报</button><p>点星标固定至战场下方 · " +
    saved.length +
    "/3</p>" +
    sections
      .map(
        ([name, ...items]) =>
          `<article><b>${name}</b><div class="destinations">${items
            .map((link) => {
              const on = saved.includes(link);
              return `<div>${destination(link)}<button data-do="pin" data-i="${links.indexOf(link)}" aria-label="收藏${link.split(" ")[1]}" aria-pressed="${on}" ${!on && saved.length === 3 ? "disabled" : ""}>${on ? "★" : "☆"}</button></div>`;
            })
            .join("")}</div></article>`,
      )
      .join("")
  );
}
