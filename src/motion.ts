import type { State } from "./world.ts";
export function frameAt(t: number, times: number[]) {
  for (let i = 0; i < times.length; i++) {
    if (t < times[i]) return i;
    t -= times[i];
  }
  return times.length - 1;
}
// 一个单位对应 100 毫秒。攻击前五拍蓄势，出手后四拍收招。
export function poseTime(s: State, sub: number) {
  if (s.venture) return 7 + ((s.clockwise % 6) + sub) * 1.5;
  if (s.trial) return 7 + (s.beat % 9) + sub;
  if (!s.lastSwing) return s.phase + sub;
  const age = s.elapsedTicks - s.lastSwing + sub;
  if (age < 4) return 12 + age;
  if (!s.enemy && !s.twin && !s.flank.some(Boolean)) return 16;
  return Math.max(6, Math.min(11.99, 12 - s.swing + sub));
}
export function stride(p: number, clock: number) {
  const walk = p < 6,
    attack = p >= 7 && p < 16;
  const u = attack ? (p - 7) / 9 : 0;
  const reach = attack ? Math.sin(Math.PI * u) ** 2 : 0;
  return {
    lift: walk
      ? Math.abs(Math.sin((p * Math.PI) / 3)) * 4
      : attack
        ? reach * 3
        : 1.8 * Math.sin(clock / 370),
    dx: walk ? (p / 6 - 1) * 42 : reach * 30,
    angle: attack ? Math.sin((u - 0.38) * Math.PI * 2) * 5 : 0,
  };
}

// 13 拍离位，16 拍命中，19 拍恢复。侧袭沿弧线绕过前排。
export function sortie(t: number, from: number, to: number) {
  const u = Math.max(0, 1 - Math.abs(t - 16) / 3);
  const k = u * u * (3 - 2 * u);
  return { x: from + (to - from) * k, lift: Math.sin(k * Math.PI) * 52, k };
}
export const knockback = (age: number) =>
  age < 0 || age >= 3 ? 0 : Math.sin((Math.PI * age) / 3) * 16;
