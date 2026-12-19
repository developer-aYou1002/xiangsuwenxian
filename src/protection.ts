import type { State } from "./world.ts";
export const protection = () => ({ autoLock: 0 });
export const validProtection = (s: State) => s.autoLock <= 3;
export const keep = (s: State, grade: number, index: number) =>
  [false, index >= 0, grade >= 4, grade >= 3][s.autoLock];
