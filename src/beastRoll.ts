import type { State } from "./world.ts";
// 独立序列避免捕捉或孵化改变灵装掉落。
export function roll(s: State, n: number) {
  s.beastSeed = (Math.imul(s.beastSeed || s.seed, 1664525) + 1013904223) >>> 0;
  return Math.floor((s.beastSeed / 4294967296) * n);
}
