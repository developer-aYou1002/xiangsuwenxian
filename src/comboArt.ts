import type Phaser from "phaser";
import { pairs } from "./combos.ts";
import { position } from "./formation.ts";
import type { State } from "./world.ts";
export const joint = (s: State, id: number) =>
  !!s.lastPair &&
  s.elapsedTicks - s.comboAt < 7 &&
  pairs[s.lastPair - 1].includes(id);
export function drawDuet(g: Phaser.GameObjects.Graphics, s: State, t: number) {
  const j = s.lastPair - 1,
    u = (s.elapsedTicks - s.comboAt + (t % 1)) / 10;
  if (s.barrier || s.bastion)
    g.lineStyle(3, s.bastion ? 0xffc753 : 0x81ffd2, 0.7).strokeEllipse(
      245,
      203,
      402,
      155,
    );
  if (j < 0 || u >= 1) return;
  const color = [0x85e5ff, 0x80efb5, 0xffe880, 0xc38dff, 0xff964a][j];
  const a = 1 - u;
  for (const id of pairs[j]) {
    if (!s.team.includes(id)) continue;
    const p = position(s, id);
    g.lineStyle(4, color, a).strokeEllipse(p.x, p.y, 50 + u * 90, 12 + u * 24);
    g.fillStyle(color, a).fillRect(p.x - 3, p.y - 55 - u * 90, 7, 7);
  }
  for (let i = 0; i < 11; i++) {
    const x = 490 + 31 * i,
      y = 230 - (1 - u) * 192;
    g.fillStyle(color, a).lineStyle(4, color, a);
    if (j === 0)
      g.fillTriangle(
        x,
        238,
        x + 8,
        238,
        x + 2,
        238 - Math.sin(u * Math.PI) * (60 + 20 * (i % 3)),
      );
    if (j === 1)
      g.fillRect(60 + 33 * i, 255 - u * 146 + Math.sin(i) * 21, 7, 7);
    if (j === 2)
      g.lineBetween(x + 38, y - 84, x, y).lineBetween(
        x + 5,
        y - 22,
        x + 20,
        y - 15,
      );
    if (j === 3)
      g.fillRect(
        584 + Math.cos(i * 2) * u * 161,
        192 + Math.sin(i * 2) * u * 94,
        10,
        10,
      );
    if (j === 4) g.fillRect(92 + i * 31, 245 - u * 115, 23, 32);
  }
}
