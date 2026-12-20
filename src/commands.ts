import type { State } from "./world.ts";
import { moveRow } from "./formation.ts";
import { alive } from "./followers.ts";
export const commands = () => ({
  markSide: 0,
  holdMain: false,
  coverId: 0,
  coverTicks: 0,
  orderCD: 0,
  cutCD: 0,
  tauntId: 0,
  tauntTicks: 0,
  hardCut: false,
});
export const validCommands = (s: State) =>
  s.markSide <= 4 &&
  s.coverId <= s.bond.length &&
  s.coverTicks <= 26 &&
  s.orderCD <= 45 &&
  s.cutCD <= 75 &&
  s.tauntId <= s.bond.length &&
  s.tauntTicks <= 26 &&
  (!s.hardCut || s.sealNext);
export const marked = (s: State) =>
  s.flank[s.markSide - 1] ? s.markSide - 1 : -1;
export const sideTarget = (s: State) =>
  marked(s) >= 0
    ? marked(s)
    : s.enemy || s.twin
      ? -1
      : s.flank.findIndex(Boolean);
export function coolCommands(s: State) {
  if (s.tauntTicks) s.tauntTicks--;
  if (s.coverTicks) s.coverTicks--;
  if (s.orderCD) s.orderCD--;
  if (s.cutCD) s.cutCD--;
  if (marked(s) < 0) s.markSide = 0;
}
export function issue(s: State, key: string, id: number) {
  if (!s.hp || s.venture || s.trial) return false;
  if (key === "aim") {
    if (id !== 0 && !s.flank[id - 1]) return false;
    s.markSide = id;
    s.holdMain = id === 0;
    return true;
  }
  if (key === "cut") {
    if (s.cutCD || s.sealNext) return false;
    s.sealNext = true;
    s.cutCD = 75;
    s.hardCut = true;
    return true;
  }
  if (s.orderCD || (id !== 0 && !alive(s, id))) return false;
  if (key === "taunt") {
    if (!s.front[id]) return false;
    s.tauntId = id;
    s.tauntTicks = 26;
    s.threat[id] = 1000;
    s.orderCD = 45;
    return true;
  }
  if (key === "fallBack") {
    if (!s.front[id] || !moveRow(s, id)) return false;
    s.threat[id] = 0;
  } else if (key !== "coverUnit") return false;
  s.coverId = id;
  s.coverTicks = 26;
  s.orderCD = 45;
  return true;
}
export const covered = (s: State, id: number, hit: number) =>
  s.coverTicks && s.coverId === id ? Math.floor(hit * 0.55) : hit;
