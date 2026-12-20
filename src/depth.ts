import type Phaser from "phaser";
import type { State } from "./world.ts";
export function layerX(x: number, travel: number, speed: number) {
  return Math.floor((x - ((travel * speed) % 1200) + 1200) % 1200) - 110;
}
const palettes = [
  [0x0e3934, 0x53864a, 0xffea92],
  [0x362332, 0x925534, 0xffcb79],
  [0x101e38, 0x38577a, 0xa4efff],
  [0x132e43, 0x76a7c2, 0xedffff],
  [0x301c2e, 0x904538, 0xff9842],
  [0x142953, 0x388690, 0x6bfffb],
];
const sites = [0, 1, 1, 2, 5, 1, 3, 4, 5, 2];
type Graphics = Phaser.GameObjects.Graphics;
function stone(g: Graphics, x: number, y: number, p: number[]) {
  g.fillStyle(p[0])
    .fillRect(x - 20, y + 7, 42, 22)
    .fillRect(x - 13, y, 28, 9);
  g.fillStyle(p[1])
    .fillRect(x - 14, y, 27, 4)
    .fillRect(x - 19, y + 6, 12, 4);
}
export function paintDepth(
  s: State,
  layer: { mist: Graphics; near: Graphics },
  time: { step: number; clock: number; zone: number },
) {
  const { mist, near } = layer,
    { step, clock } = time;
  const type = s.region ? sites[s.region - 1] : time.zone;
  const p = palettes[type],
    spark = type === 4 || type === 5;
  mist.clear();
  near.clear();
  for (let j = 0; j < 9; j++) {
    const x = layerX(j * 347, step + clock * 0.28, 0.038),
      y = 72 + (j % 4) * 32 + Math.floor(Math.sin(clock / 1200 + j) * 4);
    for (let k = 0; k < 4; k++)
      mist
        .fillStyle(p[2], 0.06)
        .fillRect(x + 13 * k, y - k * 4, 123 - 23 * k, 5 + k * 2);
  }
  for (let i = 0; i < 22; i++) {
    const x = layerX(i * 113, step, 0.165),
      y = 303 + Math.floor(Math.cos(i * 31) * 6);
    if (i % 3 === 0) stone(near, x, y, p);
    for (let j = 0; j < 6; j++) {
      const h = 9 + ((i * 5 + j * 11) % 22),
        dx = x + j * 6;
      const bend = Math.round(Math.sin(clock / 630 + i) * 3 + j - 3);
      near
        .fillStyle(p[0], 0.94)
        .fillTriangle(dx, 324, dx + 8, 324, dx + bend * 2, 324 - h);
      near.fillStyle(p[1], 0.95).fillRect(dx + bend * 2, 324 - h, 3, 7);
      if (j === 2 && i % 2 === 0)
        near.fillStyle(p[2], 0.8).fillRect(dx + bend * 2, 321 - h, 4, 4);
    }
    if (spark || i % 3 === 0) {
      const u = (clock / 2200 + i * 0.13) % 1;
      near.fillStyle(p[2], 0.86 * (1 - u)).fillRect(x + 12, 305 - u * 65, 4, 4);
    }
  }
}
