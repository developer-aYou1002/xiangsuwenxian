import type Phaser from "phaser";
import type { State } from "./world.ts";
import { wornBy } from "./wardrobe.ts";
import { word } from "./sockets.ts";
export const gearArt = () => ({ showRegalia: true });
export const validGearArt = (s: State) => typeof s.showRegalia === "boolean";
const palette = [
  0xffcf75, 0xffdb78, 0x6ed0ff, 0xc698ff, 0xff586f, 0x8dfbff, 0xff9041,
  0xb987ff, 0x6cffe0, 0xff95ca,
];
export function regaliaOf(s: State, id: number) {
  const equipped = wornBy(s, id);
  let dark = 0,
    rune = 0,
    awakened = false;
  for (const n of equipped) {
    if (!n) continue;
    const g = s.bag.find((v) => v.id === n);
    if (!g || (s.mode && !g.durability)) continue;
    dark ||= g.dark || 0;
    if (g.sockets)
      rune ||=
        word(g)?.code === "456"
          ? 0xff935e
          : word(g)?.code === "564"
            ? 0x76ebff
            : word(g)
              ? 0xb699ff
              : 0;
    awakened ||= !!g.soul?.[2];
  }
  return { dark, rune, awakened };
}
export function drawGear(
  g: Phaser.GameObjects.Graphics,
  s: State,
  id: number,
  x: number,
  y: number,
  t: number,
) {
  if (!s.showRegalia || s.trial || s.venture) return;
  const { dark, rune, awakened } = regaliaOf(s, id);
  const scale = id ? 0.68 : 1,
    c = palette[dark],
    fire = !id && s.flameTicks;
  const block = (
    a: number,
    b: number,
    w: number,
    h: number,
    tint: number,
    alpha = 1,
  ) =>
    g
      .fillStyle(tint, alpha)
      .fillRect(
        Math.round(x + a * scale),
        Math.round(y + b * scale),
        Math.ceil(w * scale),
        Math.ceil(h * scale),
      );
  if (rune) {
    g.lineStyle(3, rune, 0.82).strokeEllipse(x, y, 120 * scale, 22 * scale);
    for (let k = 0; k < 8; k++) {
      const a = t / 850 + (k * Math.PI) / 4;
      block(58 * Math.cos(a) - 3, 11 * Math.sin(a) - 3, 7, 6, rune);
    }
  }
  if (awakened || fire) {
    for (const side of [-1, 1])
      for (let k = 0; k < 4; k++) {
        const rise = Math.round(4 * Math.sin(t / 380 + k * 0.4));
        for (let j = 0; j < 10 - k; j++) {
          const a = side * (22 + j * 6),
            b = -34 - j * 5 + k * 8 + rise;
          block(a, b, 8, 9, 0x412945);
          block(a + 1, b + 1, 6, 6, fire ? 0xff6435 : c);
          block(a + 2, b + 1, 4, 2, 0xfff7da);
        }
      }
  }
  if (dark) {
    for (let k = 0; k < 3; k++) {
      const a = t / 620 + (2 * Math.PI * k) / 3,
        dx = 66 * Math.cos(a),
        dy = -68 + 24 * Math.sin(a);
      block(dx - 5, dy - 8, 10, 16, 0x302132);
      block(dx - 2, dy - 12, 4, 24, c);
      block(dx - 7, dy - 3, 14, 6, c);
      block(dx - 2, dy - 2, 4, 4, 0xfffceb);
    }
  }
}
