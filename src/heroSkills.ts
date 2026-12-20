import { hasDark } from "./umbral.ts";
import { decide } from "./orders.ts";
import type { State } from "./world.ts";
export const techniques = ["裂空斩", "回元诀", "镇魔印"];
export const recovery = [40, 80, 65];
export const heroSkills = () => ({
  heroCD: [0, 0, 0],
  queued: 0,
  autoCast: false,
  swing: 0,
  delayed: false,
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
  if (!s.lastSwing) return s.phase === 12;
  if (s.swing) return false;
  // 反击和收尾帧让位给敌人。下轮归还推迟的一步，避免攻速档位合并。
  if (s.phase === 16 || s.phase === 19) {
    s.delayed = true;
    return false;
  }
  return s.phase >= 6;
}
export function queue(s: State, i: number) {
  if (!Number.isInteger(i) || s.heroCD[i] !== 0) return false;
  s.queued = s.queued === i + 1 ? 0 : i + 1;
  return true;
}
export function activate(s: State, max: number, atk: number, limit = s.enemy) {
  let i = s.queued - 1;
  if (i < 0 && s.autoCast && s.customCast) i = decide(s, max, limit);
  else if (i < 0 && s.autoCast)
    i =
      [1, 2, 0].find(
        (k) =>
          !s.heroCD[k] &&
          (k === 0 ||
            (k === 1 && s.hp * 2 <= max && !hasDark(s, 4)) ||
            (k === 2 && s.wave === 3 && !s.sealNext)),
      ) ?? -1;
  if (i === 1 && hasDark(s, 4)) {
    s.queued = 0;
    return 0;
  }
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
