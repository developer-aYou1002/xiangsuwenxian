import type { State } from "./world.ts";
import type Phaser from "phaser";
export const allyRobes = () => ({ showMantles: true });
export const validAllyRobes = (s: State) => typeof s.showMantles === "boolean";
export const mantles = [
  "素衣",
  "流绶",
  "双绶",
  "凝辉",
  "引星",
  "丹轮",
  "灵羽",
  "双羽",
  "霞冠",
];
const tints = [
  0xff643a, 0x52edab, 0x74f5e2, 0xf3b052, 0x98dfff, 0x58baff, 0x52edab,
  0xac82ef, 0xf3b052, 0xce88ff, 0xffd875, 0xff89ce,
];
export function mantle(
  g: Phaser.GameObjects.Graphics,
  s: State,
  i: number,
  x: number,
  y: number,
  time: number,
) {
  const r = s.allyRealm[i],
    c = tints[i];
  if (!r || !s.showMantles || s.trial || s.venture) return;
  const block = (dx: number, dy: number, w: number, h: number, color = c) =>
    g.fillStyle(color).fillRect(Math.round(x + dx), Math.round(y + dy), w, h);
  const gold = 0xffeda5;
  for (let row = 0; row < (r === 1 ? 1 : 2); row++) {
    for (let k = 0; k < 10; k++) {
      const dy =
        -38 +
        row * 7 +
        k * (row ? 2 : 0) +
        Math.sin(time / 270 + k * 0.42 + i) * 4;
      block(-16 - k * 3, dy, 4, 4, k === 9 ? gold : c);
    }
  }
  if (r >= 3) {
    for (const side of [-1, 1]) {
      const height = Math.sin(time / 380 + i) * 3;
      block(side * 32 - 2, -50 + height, 4, 10, gold);
      block(side * 32 - 5, -47 + height, 10, 4, r >= 4 ? c : gold);
      if (r >= 4) block(side * 39, -34 - height, 4, 4);
      if (r >= 6) {
        for (let feather = 0; feather < (r >= 7 ? 3 : 1); feather++) {
          for (let j = 0; j < 9 - feather; j++) {
            const dx = side * (17 + j * 4),
              dy = -24 + feather * 6 - j * 4 + height;
            block(dx - 3, dy, 6, 7);
            block(dx - 2, dy, 4, 2, gold);
          }
        }
      }
      if (r === 8)
        for (let j = 0; j < 5; j++)
          block(side * j * 3 - 2, -70 - Math.abs(j - 2) * 2, 4, 5, gold);
    }
  }
  if (r >= 5) {
    for (let j = 0; j < 24; j++) {
      const a = (j * Math.PI) / 12 + time / 1800;
      block(
        Math.cos(a) * 32 - 3,
        -36 + Math.sin(a) * 32,
        6,
        4,
        j % 3 ? c : gold,
      );
    }
  }
}
