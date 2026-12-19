import type { State } from "./world.ts";
import { alive } from "./followers.ts";
import { position, membersOnField } from "./formation.ts";
import type Phaser from "phaser";
export const arrays = () => ({ array: 0 });
export const validArrays = (s: State) => s.array <= 3;
export const names = ["散阵", "锋矢阵", "玄武阵", "雁行阵"];
export const demands = [
  "自由站位",
  "主角前排且至少两人居后 · 前排增伤 25%",
  "前排两人且后排有人 · 全队减伤 20%",
  "主角后排且前排有人 · 后排增伤 20%",
];
function standing(s: State) {
  return membersOnField(s).filter((id) => (id ? alive(s, id) : s.hp > 0));
}
export function formed(s: State) {
  if (!s.array || !s.hp) return false;
  const ids = standing(s),
    front = ids.filter((id) => s.front[id]).length,
    back = ids.length - front;
  if (s.array === 1) return !!s.front[0] && back >= 2;
  if (s.array === 2) return front === 2 && back > 0;
  return !s.front[0] && front > 0;
}
export function amplify(s: State, id: number, n: number) {
  if (!formed(s)) return n;
  return Math.round(
    n *
      (s.array === 1 && s.front[id]
        ? 1.25
        : s.array === 3 && !s.front[id]
          ? 1.2
          : 1),
  );
}
export const deflect = (s: State, id: number, n: number) =>
  s.array === 2 && formed(s) && (!id || alive(s, id)) ? Math.floor(n * 0.8) : n;
export function drawArray(g: Phaser.GameObjects.Graphics, s: State) {
  if (!formed(s)) return;
  const c = [0, 0xffb950, 0x54eac6, 0xc5aeff][s.array],
    ids = standing(s);
  const spots = ids.map((id) => position(s, id)).sort((a, b) => a.x - b.x);
  g.lineStyle(2, c, 0.55);
  for (const [i, p] of spots.entries()) {
    const q = spots[(i + 1) % spots.length];
    g.strokeEllipse(p.x, p.y, 62, 14).lineBetween(p.x, p.y, q.x, q.y);
  }
}
