import type { State } from "./world.ts";
export const cultivation = () => ({ late: 0 });
export const validCultivation = (s: State) =>
  s.late <= 4 && (!s.late || s.level === 7);
const phases = ["初期", "中期", "后期", "圆满"];
export const ladder = [
  ["凡人", "三流", "二流", "一流"],
  ["后天", "先天"],
  ["宗师", "大宗师"],
  Array.from("一二三四五六七八九", (n) => "炼气" + n + "层"),
  ...["筑基", "金丹", "元婴", "化神", "炼虚", "合体", "大乘"].map((name) =>
    phases.map((p) => name + p),
  ),
  ["渡劫"],
  ["飞升"],
];
export const rank = (s: State) => (s.level === 8 ? 12 : s.level + s.late);
const costs = [
  40, 88, 232, 472, 808, 1240, 1768, 2392, 2650, 2900, 3200, 3600, 0,
];
const gates = [0, 0, 1, 2, 4, 6, 8, 10, 11, 11, 11, 11, 0];
export const need = (s: State) => costs[rank(s)];
export const gate = (s: State) => gates[rank(s)];
const step = (s: State) =>
  Math.min(
    ladder[rank(s)].length - 1,
    Math.floor((s.xp * ladder[rank(s)].length) / (need(s) || 1)),
  );
export const insight = (s: State) =>
  Math.floor(step(s) / 2) + (rank(s) >= 8 ? (rank(s) - 7) * 2 : 0);
export const title = (s: State) => ladder[rank(s)][step(s)];
export function roadmap(s: State) {
  const r = rank(s),
    row = ladder[r],
    i = step(s);
  const next =
    i + 1 < row.length
      ? row[i + 1] +
        " · 再修 " +
        (Math.ceil((need(s) * (i + 1)) / row.length) - s.xp)
      : need(s)
        ? "突破至" +
          ladder[r + 1][0] +
          " · 修为 " +
          s.xp +
          "/" +
          need(s) +
          (gate(s) ? " · 通过第 " + gate(s) + " 关" : "")
        : "仙途已成";
  return (
    `<h2>境界谱 · ${title(s)}</h2><p>${next}</p><p>小境界自动晋阶，大境界手动突破，多余修为保留。小境界每两阶临时加 1 攻，晋升后转为大境界加成。炼虚起每境额外累加 2 攻。</p>` +
    ladder
      .map(
        (names, j) =>
          `<article>${j < r ? "✓ " : j === r ? "◆ " : ""}${names.map((n) => (n === title(s) ? "<strong>【" + n + "】</strong>" : n)).join(" → ")}<p>${costs[j] ? "突破需 " + costs[j] + " 修为" + (gates[j] ? " · 通过第 " + gates[j] + " 关" : "") : "终境"}</p></article>`,
      )
      .join("")
  );
}
