import type { State } from "./world.ts";
import { control, header } from "./crossUI.ts";
const empty = () => [0, 0, 0];
export const manor = () => ({
  estates: empty(),
  stockpile: empty(),
  workTicks: empty(),
});
const facilities = [
  ["聚灵泉", "essence", "界源", 1],
  ["星砂池", "dust", "灵砂", 3],
  ["玄铁峰", "ore", "玄铁", 4],
] as const;
const rate = (s: State, i: number) => s.estates[i] * facilities[i][3];
export const validManor = (s: State) =>
  s.estates.every(
    (v, i) =>
      v <= 3 &&
      (!v || !!s.passages[0]) &&
      s.stockpile[i] <= rate(s, i) * 480 &&
      s.workTicks[i] < 600 &&
      (v || !s.workTicks[i]),
  );
export function produce(s: State) {
  for (let i = 0; i < 3; i++) {
    if (
      !s.estates[i] ||
      s.stockpile[i] >= rate(s, i) * 480 ||
      ++s.workTicks[i] < 600
    )
      continue;
    s.workTicks[i] = 0;
    s.stockpile[i] = Math.min(rate(s, i) * 480, s.stockpile[i] + rate(s, i));
  }
}
function ready(s: State, i: number) {
  const n = s.estates[i] + 1;
  return (
    Number.isInteger(i) &&
    !!facilities[i] &&
    s.level === 8 &&
    s.passages[0] > 0 &&
    n <= 3 &&
    s.gold >= 500 * n &&
    s.essence >= 6 * n
  );
}
export function build(s: State, i: number) {
  if (!ready(s, i)) return false;
  const n = ++s.estates[i];
  s.gold -= 500 * n;
  s.essence -= 6 * n;
  s.workTicks[i] = 0;
  return true;
}
export function collect(s: State) {
  for (const [i, [, resource]] of facilities.entries()) {
    s[resource] += s.stockpile[i];
    s.stockpile[i] = 0;
  }
}
export function manorPage(s: State, key: string, i: number) {
  if (key === "crossHomeBuild") build(s, i);
  if (key === "crossHomeClaim") collect(s);
  return (
    header("仙府", s.essence) +
    `<p>铜钱 ${s.gold} · 灵界首胜后可建造。每分钟产出一次，最多存八小时。升级重启本轮计时，保留库存。</p>
${control("HomeClaim", 0, "一键收取", s.stockpile.some(Boolean))}` +
    facilities
      .map(([name, , unit, m], j) => {
        const n = s.estates[j] + 1,
          cap = rate(s, j) * 480;
        return `<article><b>${name} · ${n - 1}/3</b><p>${unit} ${s.stockpile[j]}/${cap} · 每级每分钟 +${m}</p>
${cap ? "<p>" + (s.stockpile[j] >= cap ? "已满" : Math.ceil((600 - s.workTicks[j]) / 10) + " 秒后产出") + "</p>" : ""}
${control("HomeBuild", j, n > 3 ? "已满级" : (n === 1 ? "建造" : "升级") + " · " + 500 * n + " 铜 " + 6 * n + " 界源", ready(s, j))}</article>`;
      })
      .join("")
  );
}
