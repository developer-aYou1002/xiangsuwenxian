import type { State } from "./world.ts";
export const ledger = () => Array<number>(12).fill(0);
export const affection = () => ({ warmth: ledger() });
export const validAffection = (s: State) =>
  s.warmth.every(
    (v, i) => !v || (s.bond[i] >= 1 + Math.floor(v / 3) && v <= 12),
  );
const gifts = [
  ["火纹扣", "玄铁", "ore", 4],
  ["清露茶", "药草", "herbs", 6],
  ["琉璃珠", "灵砂", "dust", 3],
  ["绣锦囊", "铜钱", "gold", 240],
] as const;
const likes = [0, 1, 2, 3, 2, 3, 1, 0, 0, 1, 2, 3];
export function present(s: State, i: number, j: number) {
  if (
    !Number.isInteger(i) ||
    !s.bond[i] ||
    !Number.isInteger(j) ||
    !gifts[j] ||
    s.warmth[i] >= 12
  )
    return false;
  const [, , res, n] = gifts[j];
  if (s[res] < n) return false;
  s[res] -= n;
  const old = s.warmth[i];
  s.warmth[i] = Math.min(12, old + (j === likes[i] ? 3 : 1));
  if (s.bond[i] < 5 && Math.floor(old / 3) < Math.floor(s.warmth[i] / 3))
    s.bond[i]++;
  return true;
}
export function choice(i: number, cmd: string, label: string, on = true) {
  // 自动战斗刷新面板时保留待确认选项，绝不重放立誓、扣款或领奖。
  const section = cmd.startsWith("ask")
    ? "heart" + i + "-" + cmd
    : cmd.startsWith("seal") || cmd === "cancel"
      ? "heart" + i
      : "";
  return `<button data-do="extra" data-section="${section}" data-key="heart${i}-${cmd}" ${on ? "" : "disabled"}>${label}</button>`;
}
export function giftsPage(s: State, i: number) {
  const n = s.warmth[i];
  return `<article><b>赠礼 · 亲密 ${n}/12</b><p>偏爱${gifts[likes[i]][0]}。每积满 3 点，好感升一级，最高五级。</p><progress max="12" value="${n}"></progress>
<div class="actions">${gifts.map(([title, unit, res, cost], j) => choice(i, "give" + j, title + " +" + Math.min(12 - n, j === likes[i] ? 3 : 1) + " · " + unit + " " + s[res] + "/" + cost, n < 12 && s[res] >= cost)).join("")}</div></article>`;
}
