import type { State } from "./world.ts";
export const smith = () => ({ implementsRank: [0, 0, 0] });
export const validSmith = (s: State) => s.implementsRank.every((n) => n <= 5);
const plans = [
  { name: "断云刃", stat: "攻击", value: 4, cost: [4, 1, 2, 1] },
  { name: "玄木甲", stat: "防御", value: 2, cost: [3, 2, 4, 0] },
  { name: "养心佩", stat: "气血", value: 25, cost: [1, 4, 2, 2] },
];
export const implementBonus = (s: State, i: number) =>
  s.implementsRank[i] * plans[i].value;
const stocks = (s: State) => [
  s.ore,
  s.herbs,
  s.timber,
  s.fish.reduce((a, b) => a + b, 0),
];
const cost = (s: State, i: number) =>
  plans[i].cost.map((n) => n * (1 + s.implementsRank[i]));
const possible = (s: State, i: number) =>
  Number.isInteger(i) &&
  !!plans[i] &&
  s.implementsRank[i] < 5 &&
  cost(s, i).every((n, k) => stocks(s)[k] >= n);
export function smelt(s: State, i: number) {
  if (!possible(s, i)) return false;
  const [iron, grass, wood, fish] = cost(s, i);
  s.ore -= iron;
  s.herbs -= grass;
  s.timber -= wood;
  let left = fish;
  for (let j = 0; left; j++) {
    const use = Math.min(left, s.fish[j]);
    s.fish[j] -= use;
    left -= use;
  }
  s.implementsRank[i]++;
  if (i === 2 && s.hp) s.hp += plans[i].value;
  return true;
}
const list = (counts: number[]) =>
  counts.map((n, k) => ["铁", "草", "木", "鱼"][k] + " " + n).join(" · ");
export const smithPage = (s: State) =>
  `<article><b>百炼炉</b><p>持有 ${list(stocks(s))}</p><p>炼成自动生效，三件可同时使用。鱼从低价起消耗，图鉴保留。</p></article>` +
  plans
    .map(({ name, stat, value }, i) => {
      const lv = s.implementsRank[i];
      return `<article><b>${name} · ${lv}/5</b><p>${stat} +${value * lv} ${lv < 5 ? "→ +" + value * (lv + 1) : "已满阶"}</p>${lv < 5 ? `<p>消耗 ${list(cost(s, i))}</p><button data-do="extra" data-key="lifeSmelt" data-i="${i}" ${possible(s, i) ? "" : "disabled"}>${lv ? "淬炼" : "炼制"}</button>` : ""}</article>`;
    })
    .join("");
