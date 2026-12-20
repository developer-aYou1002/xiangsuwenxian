import type { State } from "./world.ts";
import { effect } from "./infusion.ts";
export const pressure = () => ({ breach: 0 });
export const validPressure = (s: State) =>
  s.breach <= 20 && (!s.breach || (s.wave === 3 && s.rank >= 2));
export function charged(s: State) {
  if (s.rank < 2 || s.wave !== 3 || !s.enemy) return false;
  const round = s.round + Number(s.phase < 7);
  return round > 0 && round % (8 - s.rank) === 0;
}
export function punish(s: State, raw: number) {
  if (!charged(s)) return raw;
  if (s.interrupted || s.sealNext || effect(s) || s.barrier || s.bastion) {
    s.breach = 20;
    return Math.floor(raw * 0.6);
  }
  return Math.ceil(raw * (1 + 0.1 * (s.rank - 1)));
}
export const exploit = (s: State, amount: number) =>
  s.breach ? Math.ceil(amount * 1.25) : amount;
export const stance = (s: State) =>
  charged(s) && s.phase < 16
    ? "破阵将至 · 封招或施盾"
    : s.breach
      ? "破绽 · 增伤 25%"
      : "";
export const guidance =
  "噩梦、地狱、天劫首领分别每 6、5、4 回合发动破阵，反击增强 10%、20%、30%。封招、触发元素反应或持有护盾与不动如山可减伤 40%，并使全队在 2 秒内主目标伤害提高 25%。";
