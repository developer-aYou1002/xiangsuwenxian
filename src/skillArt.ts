import type Phaser from "phaser";
import type { State } from "./world.ts";
export const evolution = (level: number) => 1 + Math.floor(level / 3);
export function drawTechnique(
  g: Phaser.GameObjects.Graphics,
  s: State,
  hero: number,
  target: number,
  fraction: number,
) {
  const u = (s.elapsedTicks - s.castAt + fraction) / 7;
  if (!s.lastCast || u < 0 || u >= 1) return;
  const kind = s.lastCast - 1,
    rank = evolution(s.skill[kind]),
    c = [0xffc35b, 0x72ffb6, 0x99caff][kind];
  const fade = Math.min(1, (1 - u) * 2);
  const x = kind === 1 ? hero : target;
  if (kind === 0) {
    for (let n = 0; n < rank; n++) {
      const v = Math.min(1, Math.max(0, (u - n * 0.07) * 1.6)),
        cx = hero + (x - hero) * v,
        cy = 202 + (n - (rank - 1) / 2) * 19;
      g.lineStyle(6, c, fade * 0.55).lineBetween(cx - 44, cy, cx + 14, cy);
      g.fillStyle(0xfff5d5, fade).fillTriangle(
        cx - 24,
        cy - 3,
        cx + 30,
        cy,
        cx - 24,
        cy + 3,
      );
      g.fillStyle(c, fade).fillRect(cx - 24, cy - 9, 4, 18);
    }
  } else if (kind === 1) {
    for (let n = 0; n < rank; n++)
      g.lineStyle(2, c, fade).strokeEllipse(
        x,
        256 - u * 76 + n * 9,
        66 + n * 14,
        16 + n * 3,
      );
    for (let n = 0; n < rank * 3; n++) {
      const cx = x + Math.sin(n * 8 + u * 2) * 55,
        cy = 244 - ((u + n * 0.43) % 1) * 121;
      g.fillStyle(n % 2 ? c : 0xeaffb6, fade)
        .fillRect(cx, cy, 4, 12)
        .fillRect(cx - 4, cy + 4, 12, 4);
    }
  } else {
    for (let n = 0; n < rank; n++) {
      const r = 22 + n * 10 + u * 12;
      g.lineStyle(3, c, fade).beginPath();
      for (let k = 0; k <= 4; k++) {
        const a = u * 2 + n * 0.35 + (k * Math.PI) / 2;
        const px = x + Math.cos(a) * r,
          py = 182 + Math.sin(a) * r;
        if (k) g.lineTo(px, py);
        else g.moveTo(px, py);
      }
      g.strokePath();
    }
    g.fillStyle(0xfff2aa, fade)
      .fillRect(x - 3, 151, 6, 60)
      .fillRect(x - 15, 172, 30, 5);
  }
}
