import type { State } from "./world.ts";
import { alive, health, allyStats } from "./followers.ts";
// 单人普通主线沿用基础节奏。组队、飞升及挑战模式自动进入完整战场。
export const soloIntro = (s: State) =>
  !s.mode &&
  !s.rank &&
  !s.region &&
  !s.laps &&
  s.level < 8 &&
  !s.team.some(Boolean);
export const fullBattle = (s: State) => s.soloChallenge || !soloIntro(s);
export const formation = () => ({
  front: [1, 0, 0, 0, 0],
  threat: [0, 0, 0, 0, 0],
  focused: 0,
  spacing: 0,
});
export const maxAllies = (s: State) =>
  s.laps ? 4 : 2 + Number(s.level >= 4) + Number(s.level >= 5);
export const membersOnField = (s: State) => [0, ...s.team.filter(Boolean)];
export function validFormation(s: State) {
  const ids = membersOnField(s),
    count = ids.filter((id) => s.front[id]).length;
  return (
    s.spacing <= 2 &&
    s.focused <= s.bond.length &&
    s.front.every((v, id) => !v || (v === 1 && ids.includes(id))) &&
    count >= 1 &&
    count <= 2 &&
    ids.length - count <= 3 &&
    s.threat.every((v) => v <= 1000)
  );
}
export function normalize(s: State) {
  const ids = membersOnField(s);
  s.front.forEach((_, i) => {
    if (!ids.includes(i)) {
      s.front[i] = 0;
      s.threat[i] = 0;
    }
  });
  if (!s.front.some(Boolean)) s.front[0] = 1;
  if (ids.length === 5 && s.front.filter(Boolean).length < 2)
    s.front[ids.find((id) => !s.front[id])!] = 1;
}
export function moveRow(s: State, id: number) {
  const ids = membersOnField(s);
  if (!ids.includes(id) || ids.length === 1) return false;
  const from = s.front[id],
    other = ids.filter((i) => s.front[i] !== from);
  if (
    other.length === (from ? 3 : 2) ||
    (from && other.length === ids.length - 1)
  ) {
    if (!other.length) return false;
    s.front[other[0]] = from;
  }
  s.front[id] = 1 - from;
  return true;
}
export function provoke(s: State, id: number, amount: number) {
  s.threat[id] = Math.min(
    1000,
    s.threat[id] + Math.ceil(amount * (id === 1 ? 2 : 1)) + (id === 2 ? 10 : 0),
  );
}
export function focus(s: State, foe: number, heroMax: number) {
  if (s.tauntTicks && s.front[s.tauntId] && (!s.tauntId || alive(s, s.tauntId)))
    return s.tauntId;
  if (s.bastion && alive(s, 9)) return 9;
  const ids = [0, ...s.team.filter((id) => alive(s, id))];
  const score = (id: number) => {
    if (foe === 5)
      return (
        1 - (id ? health(s, id - 1) / allyStats(s, id - 1).hp : s.hp / heroMax)
      );
    const preferBack = foe === 2 || foe === 6;
    return (
      Number(Boolean(s.front[id]) !== preferBack) * 1200 +
      s.threat[id] +
      (id === 1 && s.front[id] ? 90 : 0)
    );
  };
  const chosen = ids.reduce((best, id) =>
    score(id) > score(best) ? id : best,
  );
  if (s.coverTicks && chosen === s.coverId && !s.front[chosen]) {
    const tanks = ids.filter((id) => s.front[id]);
    if (tanks.length)
      return tanks.reduce((a, b) => (s.threat[a] >= s.threat[b] ? a : b));
  }
  return chosen;
}
export function position(s: State, id: number) {
  const row = membersOnField(s).filter((n) => s.front[n] === s.front[id]);
  const k = Math.max(0, row.indexOf(id));
  if (s.front[id])
    return { x: row.length === 1 ? 365 : k ? 410 : 327, y: k ? 228 : 272 };
  return {
    x: (row.length === 1 ? 245 : [237, 163, 93][k]) + [0, 19, -30][s.spacing],
    y: k === 1 ? 225 : 270,
  };
}

// 阵距只修正后排的直接伤害，近战仍可突进，不会因换排停摆。
export const longReach = (id: number) =>
  [2, 3, 4, 5, 6, 7, 10, 12].includes(id);
export function reachHit(s: State, id: number, n: number) {
  if (s.front[id] || !s.spacing) return n;
  return Math.round(
    n * (longReach(id) ? [1, 0.95, 1.15] : [1, 1.15, 0.85])[s.spacing],
  );
}
