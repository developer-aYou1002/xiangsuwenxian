import type { State } from "./world.ts";
import type Phaser from "phaser";
export const colors = [
  0xff7744, 0x81f2ff, 0xbf88ff, 0x88efa4, 0xf6cd65, 0x4eefa3, 0xff98c7,
  0xab8fe2, 0xecc376, 0x66ded6, 0xf95842, 0x97bcff, 0xff963c, 0x45abea,
  0xeee3bb, 0x84fcff, 0xff5159, 0xc272fc,
];
export const blades = () => ({ blade: 0, blades: colors.map(() => 0) });
const unlocked = (s: State, n: number) => n === 0 || !!s.blades[n - 1];
export const validBlades = (s: State) =>
  unlocked(s, s.blade) &&
  s.blades.every((v, i) => v <= 1 && (i < 5 || v === s.collected[(i - 5) * 3]));
export function selectBlade(s: State, n: number) {
  if (!Number.isInteger(n) || !unlocked(s, n)) return false;
  s.blade = n;
  return true;
}
export function drawBlade(
  g: Phaser.GameObjects.Graphics,
  s: State,
  p: { x: number; y: number; flight: number; time: number },
) {
  g.clear();
  if (!s.blade || !s.hp) return;
  const i = s.blade - 1,
    color = colors[i],
    len = 15 + (i % 6),
    w = 1 + Math.floor(i / 6);
  const form = i % 3;
  const side = Math.sin(p.flight * Math.PI);
  g.setPosition(
    Math.round(p.x + [162, 106, 132][form] * p.flight),
    Math.round(p.y + [0, -64, 42][form] * side + 6 * Math.sin(p.time / 300)),
  ).setRotation(-1.13 + 1.1 * p.flight + side * [0, 1.3, -2.4][form]);
  const block = (x: number, y: number, h: number, c: number) =>
    g.fillStyle(c).fillRect(x * 3, y * 3, 3, 3 * h);
  g.fillStyle(color, 0.19).fillEllipse(20, 0, 95, 29);
  for (let x = 0; x < len; x++) {
    const a = Math.min(w, len - x - 1, 1 + Math.floor(x / 2));
    block(x, -a - 1, 2 * a + 3, 0x16213b);
    block(x, -a, 2 * a + 1, color);
    block(x, -a, 1, 0xfffee0);
    if (a > 1 && x % 4 === 2) block(x, 0, 1, 0x36426b);
  }
  for (let x = -6; x < 0; x++) block(x, -1, 3, x % 2 ? 0x603331 : 0xdfa951);
  for (let j = -1; j < 2; j++)
    block(j, -4 + Math.abs(j), 9 - 2 * Math.abs(j), j ? 0x774128 : 0xffdb79);
  block(0, -1, 3, color);
  block(-7, -1, 3, color);
}
