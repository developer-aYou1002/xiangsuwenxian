import type Phaser from "phaser";
import type { State } from "./world.ts";
export function drawPath(
  g: Phaser.GameObjects.Graphics,
  s: State,
  h: number,
  x: number,
  t: number,
) {
  if (!s.path) return;
  const c = [
    0, 0xeaffff, 0xffde71, 0xfe435f, 0xce9eff, 0x97ff62, 0xff803b, 0x83eaff,
    0xffedb8,
  ][s.path];
  const u = Math.max(0, Math.min(1, (t - 10) / 2));
  g.lineStyle(3, c, 0.9).fillStyle(c, 0.85);
  if (s.path === 2) g.strokeEllipse(h, 217, 115, 118);
  if (s.path === 8)
    for (const sign of [-1, 1]) {
      const a = h - 54 + u * (x - h + 32),
        b = 173 + sign * 20 - 32 * Math.sin(u * Math.PI);
      g.fillEllipse(a, b, 25, 20)
        .fillTriangle(a - 12, b, a - 30, b - 14 * sign, a, b - 7)
        .fillStyle(0x243035)
        .fillRect(a + 5, b - 4, 4, 4)
        .fillStyle(c);
    }
  if (t < 10 || t > 14) return;
  const px = h + (x - h) * u;
  if (s.path === 1)
    for (let i = 0; i < 3; i++) {
      const y = 122 + i * 24 + u * 40;
      g.fillTriangle(px + 25, y, px - 12, y - 3, px - 12, y + 3).lineBetween(
        px - 15,
        y - 6,
        px - 15,
        y + 6,
      );
    }
  if (s.path === 3)
    g.lineStyle(6, c).beginPath().arc(px, 209, 44, -1.6, 1.6).strokePath();
  if (s.path === 4) {
    g.beginPath()
      .moveTo(x - 10, 48)
      .lineTo(x + 16, 111)
      .lineTo(x - 14, 112)
      .lineTo(x, 216);
    s.flank.forEach((hp, i) => {
      if (hp) g.lineTo([575, 650, 548, 634][i], [217, 229, 129, 133][i]);
    });
    g.strokePath();
  }
  if (s.path === 5)
    for (let i = 0; i < 9; i++)
      g.fillCircle(
        x + Math.cos(i * 4) * 40,
        243 - ((i * 17 + t * 40) % 95),
        3 + (i % 4),
      );
  if (s.path === 6)
    g.fillCircle(px, 70 + u * 140, 14).lineBetween(
      px,
      70 + u * 140,
      px - 31,
      27 + u * 140,
    );
  if (s.path === 7)
    for (let i = -2; i <= 2; i++)
      g.fillTriangle(
        x + i * 18 - 8,
        260,
        x + i * 18 + 8,
        260,
        x + i * 24,
        260 - u * (92 - 15 * Math.abs(i)),
      );
}
