import type Phaser from "phaser";
import type { State } from "./world.ts";
import { colors } from "./blades.ts";
// 对应横扫八帧的掌心与杖端，坐标相对脚底。
const grip = [
  [7, -27, 26, -49],
  [10, -31, 28, -55],
  [16, -38, 22, -76],
  [16, -36, 37, -58],
  [9, -34, 37, -39],
  [6, -27, 31, -15],
  [7, -28, 31, -46],
  [6, -29, 27, -46],
];
export function weaponStep(s: State, p: number) {
  const form = s.blade ? 1 + ((s.blade - 1) % 3) : s.worn[0];
  const u = Math.max(0, Math.min(1, (p - 7) / 9));
  const thrust = Math.sin(u * Math.PI) ** 2;
  return {
    form,
    thrust,
    advance: [0, 26, -9, 10][form] * thrust,
    lift: [0, 3, 23, 12][form] * thrust,
    angle: [0, 7, -12, 16][form] * thrust,
  };
}
export function strikeArt(
  g: Phaser.GameObjects.Graphics,
  s: State,
  a: { p: number; x: number; y: number; frame: number; skin: number },
) {
  g.clear();
  if (!s.hp || a.p < 7 || a.p >= 16) return;
  const { form, thrust } = weaponStep(s, a.p);
  const color = s.blade
    ? colors[s.blade - 1]
    : [0x71fff0, 0x80ffa0, 0x80dfff, 0xffbc4e][form];
  const [x, y, h, k] =
    a.skin === 1
      ? grip[a.frame - 8]
      : a.p < 11
        ? [0, -32, -36, -60]
        : [23, -33, 57, -36];
  g.setPosition(a.x, a.y);
  if (s.worn[0] || s.blade) {
    g.lineStyle(6, color, 0.45)
      .lineBetween(x, y, h, k)
      .lineStyle(2, 0xfffbed)
      .lineBetween(x, y, h, k);
    g.fillStyle(color)
      .fillRect(h - 4, k - 4, 8, 8)
      .fillStyle(0xffffff)
      .fillRect(h - 2, k - 2, 4, 4);
  }
  const v = (a.p - 10) / 5;
  if (v < 0 || v > 1) return;
  const fade = Math.sin(v * Math.PI);
  if (form === 1) {
    for (let j = -1; j <= 1; j++)
      g.fillStyle(color, fade).fillTriangle(
        38,
        -32 + j * 13,
        40,
        -26 + j * 13,
        65 + 65 * v,
        -30 + j * 3,
      );
  } else if (form === 2) {
    for (let j = 0; j < 4; j++) {
      const dx = 40 + j * 18;
      g.fillStyle(color, 0.8 * fade).fillTriangle(
        dx,
        0,
        dx + 13,
        0,
        dx + 22,
        -(36 + j * 10) * fade,
      );
      g.fillStyle(0xffffff, fade).fillTriangle(
        dx,
        0,
        dx + 4,
        0,
        dx + 22,
        -(36 + j * 10) * fade,
      );
    }
  } else {
    const end = -1.55 + v * 3.3;
    for (let i = 0; i < 11; i++) {
      const angle = end - i * 0.13,
        r = 62 + thrust * 10;
      g.fillStyle(i < 3 ? 0xffffdf : color, (1 - i / 11) * fade).fillRect(
        Math.cos(angle) * r,
        -41 + Math.sin(angle) * r * 0.65,
        10,
        8,
      );
    }
    if (form === 3)
      g.lineStyle(4, color, fade).strokeEllipse(66, 0, 160 * v, 34 * v);
  }
}
