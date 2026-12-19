import type { State } from "./world.ts";
const list = (): number[] => Array(12).fill(0);
export const missions = () => ({
  jobs: list(),
  due: list(),
  elapsedTicks: 0,
  bounty: 0,
  hunted: 0,
  solved: 0,
  returned: 0,
});
export const routes = ["药王谷采药", "寒山采矿", "遗迹寻宝"],
  minutes = [30, 120, 480],
  prizes = ["40 药草", "48 玄铁", "120 灵砂与 3000 铜"];
export function validMissions(s: State) {
  return (
    s.bounty <= 8 &&
    s.hunted <= (s.bounty ? goal(s.bounty - 1) : 0) &&
    s.jobs.every((j, i) =>
      j
        ? j <= 3 &&
          s.bond[i] &&
          !s.team.includes(i + 1) &&
          s.due[i] > 0 &&
          s.due[i] <= s.elapsedTicks + minutes[j - 1] * 600
        : !s.due[i],
    )
  );
}
export const goal = (f: number) => (f % 4 === 3 ? 1 : 3);
export function hunt(s: State, foe: number) {
  if (s.bounty === foe + 1 && s.hunted < goal(foe)) s.hunted++;
}
export function mission(s: State, key: string, n: number) {
  if (!Number.isInteger(n) || n < 0) return false;
  if (key === "accept" && !s.bounty && n < 8) {
    s.bounty = n + 1;
    return true;
  }
  if (s.bounty && key === "collect" && s.hunted === goal(s.bounty - 1)) {
    s.solved++;
    s.gold += 500;
    s.dust += 10;
    s.hunted = s.bounty = 0;
    return true;
  }
  if (s.bounty && key === "abandon" && s.hunted < goal(s.bounty - 1)) {
    s.hunted = s.bounty = 0;
    return true;
  }
  if (key === "send") {
    const i = Math.floor(n / 3),
      j = n % 3;
    if (!s.bond[i] || s.team.includes(i + 1) || s.jobs[i]) return false;
    s.jobs[i] = j + 1;
    s.due[i] = s.elapsedTicks + minutes[j] * 600;
    return true;
  }
  if (!s.jobs[n]) return false;
  if (s.elapsedTicks >= s.due[n] && key === "return") {
    if (s.jobs[n] === 1) s.herbs += 40;
    if (s.jobs[n] === 2) s.ore += 48;
    if (s.jobs[n] === 3) {
      s.dust += 120;
      s.gold += 3000;
    }
    s.returned++;
  } else if (key !== "recall" || s.elapsedTicks >= s.due[n]) return false;
  s.due[n] = s.jobs[n] = 0;
  return true;
}
