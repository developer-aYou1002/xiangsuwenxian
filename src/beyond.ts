import type { State } from "./world.ts";
export const beyond = () => ({
  portal: 0,
  lastPortal: 0,
  passages: Array<number>(12).fill(0),
  essence: 0,
  repeatGate: false,
});
export const skiesAbove = ["灵界"];
// 地名、守关者、场景、首领图集、四波敌人。
export const gates = [
  ["听泉谷", "照水灵狐", 0, 1, [0, 5, 1, 3]],
  ["藏风泽", "青岚木魁", 1, 0, [1, 4, 2, 7]],
  ["栖霞台", "衔月霜鸾", 6, 6, [5, 2, 6, 3]],
] as const;
export const titleOf = (id: number) =>
  skiesAbove[Math.floor((id - 1) / 3)] + " · " + gates[id - 1][0];
export const accessible = (s: State, j: number) =>
  Number.isInteger(j) &&
  !!gates[j] &&
  s.level === 8 &&
  (j === 0 || s.passages[j - 1] > 0);
export const validBeyond = (s: State) =>
  s.lastPortal <= gates.length &&
  (!s.portal ||
    (s.mode === 1 &&
      !s.region &&
      !s.nightRun &&
      !s.venture &&
      !s.trial &&
      accessible(s, s.portal - 1))) &&
  s.passages.every(
    (n, j) =>
      !n ||
      (!!gates[j] &&
        (s.level === 8 || !!s.laps) &&
        (!j || s.passages[j - 1] > 0)),
  );
export function rewardGate(s: State) {
  const j = s.portal - 1,
    first = !s.passages[j],
    amount = 4 + j * 2 + (first ? 12 : 0);
  s.essence += amount;
  s.passages[j]++;
  return gates[j][1] + (first ? " · 首通" : "") + " · 界源 +" + amount;
}
