import type { State } from "./world.ts";
type Goal = [string, string, number, (s: State) => number];
export const goals: Goal[] = [
  ["百战不殆", "累计击败", 100, (s) => s.kills],
  ["云关破阵", "主线通关", 1, (s) => s.clears],
  ["登云客", "无尽塔层数", 10, (s) => s.peak],
  ["藏锋", "解锁剑形", 3, (s) => s.blades.filter(Boolean).length],
  ["集珍", "点亮首领装备", 12, (s) => s.collected.filter(Boolean).length],
  ["万宝归宗", "点亮首领装备", 39, (s) => s.collected.filter(Boolean).length],
  ["金兰之契", "结识道友", 4, (s) => s.bond.filter(Boolean).length],
  ["炼器师", "铸造本命法宝", 4, (s) => s.refined.filter(Boolean).length],
  ["试劫登仙", "渡劫成功", 7, (s) => s.victories],
  ["行者", "平定地区", 3, (s) => s.conquests.filter(Boolean).length],
  ["踏遍十地", "平定地区", 10, (s) => s.conquests.filter(Boolean).length],
  ["浮屿访仙", "浮屿通关", 3, (s) => s.delves],
];
export const merits = () => ({ medals: goals.map(() => 0) });
const met = (s: State, i: number) => goals[i][3](s) >= goals[i][2];
export const validMerits = (s: State) =>
  s.medals.every((v, i) => !v || (v === 1 && met(s, i)));
export function award(s: State, i: number) {
  if (!Number.isInteger(i) || !goals[i] || s.medals[i] || !met(s, i))
    return false;
  s.medals[i] = 1;
  s.gold += 300;
  s.dust += 10;
  return true;
}
export function gallery(s: State) {
  return (
    `<p>已领 ${s.medals.filter(Boolean).length}/${goals.length} · 每项 300 铜与 10 灵砂，限领一次。现有 ${s.gold} 铜、${s.dust} 灵砂。</p>` +
    goals
      .map(
        ([name, desc, cap, value], i) => `
 ${i % 3 ? "" : "<h3>" + ["战斗", "收集", "养成", "探索"][i / 3] + "</h3>"}
 <article><b>${name}</b>　${desc} ${Math.min(value(s), cap)}/${cap}
 <button data-do="extra" data-key="bookP8Award" data-i="${i}" ${s.medals[i] || !met(s, i) ? "disabled" : ""}>${s.medals[i] ? "已领" : met(s, i) ? "领取" : "未达成"}</button></article>`,
      )
      .join("")
  );
}
