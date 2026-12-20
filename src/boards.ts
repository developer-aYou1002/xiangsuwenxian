import type { State } from "./world.ts";
import { tiers } from "./difficulty.ts";
import { professions } from "./followers.ts";
export const boards = () => ({
  hitBoard: Array<number>(13).fill(0),
  heightBoard: tiers.map(() => 0),
  timeBoard: tiers.map(() => 0),
});
export const validBoards = (s: State) =>
  s.heightBoard.every((n) => n <= s.peak) &&
  s.timeBoard.every((n) => !n || !!s.clears);
export function bestHit(s: State, id: number, actual: number) {
  s.hitBoard[id] = Math.max(s.hitBoard[id], actual);
}
export function finishRank(s: State) {
  if (s.climbing) s.heightBoard[s.rank] = s.peak;
  if (!s.mode && !s.region && s.stage === 11 && s.duration) {
    s.timeBoard[s.rank] = Math.min(s.duration, s.timeBoard[s.rank] || Infinity);
  }
}
function chart(title: string, rows: number[], labels: string[], unit: string) {
  const speed = unit === "秒";
  const records = rows
    .map((value, i) => ({ value, label: labels[i] }))
    .filter((a) => a.value)
    .sort((a, b) => (speed ? a.value - b.value : b.value - a.value));
  return `<article><b>${title}</b>${records.map(({ value, label }, j) => `<p>${j + 1}　${label}　<strong>${speed ? (value / 10).toFixed(1) : value} ${unit}</strong></p>`).join("") || "<p>暂无记录</p>"}</article>`;
}
export function standings(s: State) {
  return (
    "<p>保存在当前存档，从本版起记录。伤害按主线、十地与副本单次出手实际扣血合计，含群伤。</p>" +
    chart("最高单击伤害", s.hitBoard, ["主角", ...professions], "伤害") +
    chart("无尽塔最高层", s.heightBoard, tiers, "层") +
    chart("主线第十二关最快通关", s.timeBoard, tiers, "秒")
  );
}
