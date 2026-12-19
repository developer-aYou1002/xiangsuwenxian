import type { State } from "./world.ts";
export const techniques = ["裂空斩", "回元诀", "镇魔印"];
export const recovery = [40, 80, 65];
export const heroSkills = () => ({
  heroCD: [0, 0, 0],
  queued: 0,
  autoCast: false,
  swing: 0,
  lastSwing: 0,
  casts: 0,
  lastCast: 0,
  castAt: 0,
});
export function validSkills(s: State) {
  return (
    s.swing <= 13 &&
    s.queued <= 3 &&
    s.lastCast <= 3 &&
    s.lastSwing <= s.elapsedTicks &&
    s.castAt <= s.elapsedTicks &&
    s.heroCD.every((n, i) => n <= recovery[i])
  );
}
export const heroInterval = (s: State) =>
  13 - Math.min(5, Math.floor((s.skill[2] + s.craft[1] + s.meridian) / 4));
export function readyHero(s: State) {
  for (let i = 0; i < 3; i++) if (s.heroCD[i]) s.heroCD[i]--;
  if (s.swing) s.swing--;
  if (!s.hp || (!s.twin && !s.enemy && !s.flank.some(Boolean))) return false;
  if (
    !s.swing &&
    (s.phase === 12 ||
      (s.phase > 6 &&
        s.phase < 19 &&
        s.phase !== 16 &&
        s.lastSwing &&
        s.elapsedTicks - s.lastSwing < 18 &&
        heroInterval(s) < 13))
  )
    return true;
  return false;
}
export function queue(s: State, i: number) {
  if (!Number.isInteger(i) || s.heroCD[i] !== 0) return false;
  s.queued = s.queued === i + 1 ? 0 : i + 1;
  return true;
}
export function activate(s: State, max: number, atk: number) {
  let i = s.queued - 1;
  if (i < 0 && s.autoCast)
    i =
      [1, 2, 0].find(
        (k) =>
          !s.heroCD[k] &&
          (k === 0 ||
            (k === 1 && s.hp * 2 <= max) ||
            (k === 2 && s.wave === 3 && !s.sealNext)),
      ) ?? -1;
  if (i < 0 || s.heroCD[i]) return 0;
  s.heroCD[i] = recovery[i];
  s.queued = 0;
  s.lastCast = i + 1;
  s.castAt = s.elapsedTicks;
  s.casts++;
  if (i === 1) s.hp = Math.min(max, s.hp + Math.ceil(max * 0.25));
  if (i === 2) s.sealNext = true;
  return i === 0 ? atk : 0;
}
