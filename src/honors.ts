import type { State } from "./world.ts";
import { goals } from "./merits.ts";
export const honors = () => ({ honor: 0 });
export const validHonors = (s: State) => !s.honor || !!s.medals[s.honor - 1];
export const epithet = (s: State) => (s.honor ? goals[s.honor - 1][0] : "");
const size = (i: number) => [3, 2, 2][i % 3] + Number(i >= 6);
export const boon = (s: State, k: number) =>
  s.honor && (s.honor - 1) % 3 === k ? size(s.honor - 1) : 0;
export function wearHonor(s: State, i: number) {
  if (!Number.isInteger(i) || !s.medals[i]) return false;
  s.honor = s.honor === i + 1 ? 0 : i + 1;
  return true;
}
export function badges(s: State) {
  return (
    "<p>领取对应成就即可解锁。仅佩戴的一枚生效，暴击率最高 80%。再次点击卸下。</p>" +
    goals
      .map(
        (
          [name],
          i,
        ) => `<article><b>${name}</b> · ${["攻击", "防御", "暴击"][i % 3]} +${size(i)}${i % 3 === 2 ? "%" : ""}
 <button data-do="extra" data-key="bookP8Wear" data-i="${i}" ${s.medals[i] ? "" : "disabled"}>${s.honor === i + 1 ? "已佩戴 · 卸下" : s.medals[i] ? "佩戴" : "未解锁"}</button></article>`,
      )
      .join("")
  );
}
