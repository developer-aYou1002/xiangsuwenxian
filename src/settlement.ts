import type { State } from "./world.ts";
const names = {
  dust: "灵砂",
  ore: "玄铁",
  jade: "灵玉",
  renown: "声望",
  inscriptions: "道印",
};
const fields = Object.keys(names) as (keyof typeof names)[];
export type Rewards = Partial<Record<keyof typeof names | "gold", number>>;
export const settlement = () => ({ spoils: fields.map(() => 0) });
export const validSettlement = (s: State) =>
  s.spoils.length === fields.length &&
  s.spoils.every((n, i) => n <= [75, 12, 5, 5, 3][i]);
export function grant(s: State, rewards: Rewards) {
  const gold = rewards.gold ?? 0;
  // 无尽逐波入账，结算只合计已领的部分。
  s.prize =
    gold + (s.venture === 2 ? 5 * s.depth * (s.depth + 1) * (1 + s.rank) : 0);
  s.gold += gold;
  s.spoils = fields.map((k) => {
    const n = rewards[k] ?? 0;
    s[k] += n;
    return n;
  });
}
export const details = (s: State) =>
  fields
    .map((k, i) => (s.spoils[i] ? " · " + names[k] + " +" + s.spoils[i] : ""))
    .join("");
