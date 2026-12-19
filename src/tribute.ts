import type { State } from "./world.ts";
import { ten, openLand } from "./atlas.ts";
export const goods = [
  "翠竹髓",
  "云纹玉",
  "黑铁令",
  "残剑心",
  "引魂砂",
  "战旗碎锦",
  "冰魄晶",
  "焰心石",
  "鲛人珠",
  "天书页",
];
const boosts = [1, 0, 2, 0, 3, 1, 2, 0, 1, 3];
const units = [2, 12, 1, 1];
const names = ["攻击", "气血", "防御", "暴击率"];
export const tribute = () => ({ goods: ten(), seals: ten() });
export const validTribute = (s: State) =>
  s.seals.every((v, i) => v <= 3 && ((!v && !s.goods[i]) || openLand(s, i)));
export function sealBonus(s: State) {
  const out = [0, 0, 0, 0];
  s.seals.forEach((n, i) => (out[boosts[i]] += units[boosts[i]] * n));
  return out;
}
export function collectLocal(s: State) {
  if (!s.region) return "";
  const i = s.region - 1,
    n =
      s.wave === 3
        ? 3 + s.rank + Number(s.choices[i] === 1)
        : s.wave === 2
          ? 1
          : 0;
  s.goods[i] += n;
  return n ? goods[i] + " +" + n : "";
}
const price = (n: number) => [4, 8, 16][n];
export function engrave(s: State, i: number) {
  const cost = price(s.seals[i]);
  if (!cost || s.goods[i] < cost || !openLand(s, i)) return false;
  s.goods[i] -= cost;
  s.seals[i]++;
  if (boosts[i] === 1) s.hp += units[1];
  return true;
}
export function tributePanel(s: State, i: number) {
  const k = boosts[i],
    n = s.seals[i],
    cost = price(n);
  return `<article>${goods[i]} × ${s.goods[i]} · 地印 ${n}/3 <p>第三波掉 1，首领掉 ${3 + s.rank + Number(s.choices[i] === 1)}。每级永久提升${names[k]} ${units[k]}${k === 3 ? "%" : ""}，各地叠加。</p>
 <button data-do="extra" data-key="engrave" data-i="${i}" ${!cost || s.goods[i] < cost ? "disabled" : ""}>${cost ? "刻印 · " + cost + " 份" : "地印圆满"}</button></article>`;
}
