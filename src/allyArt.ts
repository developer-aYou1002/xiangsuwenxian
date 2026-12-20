import type Phaser from "phaser";
import type { State } from "./world.ts";
const colors = [
  0xff754b, 0x66ffbd, 0xe4ff67, 0xdc98ff, 0xa5dbff, 0x65e7d8, 0xaef181,
  0x9174ff, 0xffbd48, 0xe670ce, 0xf04331, 0xffc9f4,
];
export function actionPose(id: number, t: number) {
  const u = Math.min(1, Math.max(0, t / 4)),
    reach = Math.sin(Math.PI * u);
  return {
    u,
    step: reach * [31, 4, 7, 10, 23, 0, 3, 55, 16, 6, 36, 8][id - 1],
    lift: reach * [3, 7, 1, 8, 9, 5, 6, 14, 0, 4, 11, 13][id - 1],
  };
}
type Aim = {
  x: number;
  y: number;
  end: number;
  u: number;
  heal: { x: number; y: number };
};
export function signatureArt(
  g: Phaser.GameObjects.Graphics,
  s: State,
  id: number,
  a: Aim,
) {
  const c = colors[id - 1],
    { u, end } = a,
    fade = Math.min(1, (1 - u) * 4),
    t = Math.min(1, u * 1.6);
  const x = a.x + (end - a.x) * t,
    y = a.y + (201 - a.y) * t - Math.sin(Math.PI * t) * 34;
  g.lineStyle(3, c, fade).fillStyle(c, fade);
  const count = s.attacks[id - 1];
  if (id === 2 || (id === 7 && count % 2 === 0)) {
    const h = a.heal;
    g.strokeEllipse(h.x, h.y - 4, 28 + 42 * u, 14);
    for (let j = -1; j <= 1; j++) {
      const z = h.y - 18 - 54 * u + j * 10;
      g.fillRect(h.x + j * 18 - 6, z, 13, 4).fillRect(
        h.x + j * 18 - 2,
        z - 5,
        4,
        14,
      );
    }
  } else if (id === 1 || id === 3) {
    g.lineBetween(x - (id === 1 ? 64 : 27), y, x, y).fillTriangle(
      x + 12,
      y,
      x - 3,
      y - 6,
      x - 3,
      y + 6,
    );
    if (id === 3)
      g.lineBetween(x - 28, y - 6, x - 20, y).lineBetween(
        x - 28,
        y + 6,
        x - 20,
        y,
      );
  } else if (id === 4 || id === 12) {
    for (let j = 0; j < (id === 4 ? 1 : count % 3 === 0 ? 5 : 2); j++) {
      const z = y + 16 * Math.sin(u * 6 + j * 2);
      g.fillRect(x + j * 8, z - 12, 12, 23)
        .lineStyle(2, 0xfff4c1, fade)
        .strokeRect(x + j * 8 + 3, z - 8, 5, 12);
    }
  } else if (id === 5 || id === 8 || id === 11) {
    for (let j = 0; j < (id === 11 ? 4 : 2); j++) {
      const shift = j * 13;
      g.fillTriangle(
        x - 22 + shift,
        y + 26,
        x + shift,
        y,
        x + 32 + shift,
        y - 33,
      );
      if (id === 8) g.lineBetween(x - 26, y - 20, x + 30, y + 17);
    }
    if (id === 5 && count % 3 === 0) g.strokeCircle(end, 201, 44 * u);
  } else if (id === 6 || id === 9) {
    for (let j = 0; j < 3; j++)
      g.beginPath()
        .arc(
          id === 9 ? a.x : x - j * 15,
          id === 9 ? a.y : y,
          22 + j * 8,
          -1.1,
          1.1,
        )
        .strokePath();
  } else {
    for (let j = 0; j < 6; j++)
      g.fillCircle(x - j * 5, y + Math.sin(u * 9 + j) * 10, id === 10 ? 6 : 4);
  }
  const spell = s.lastSpell[id - 1];
  if (spell && s.spellCD[id - 1] >= [70, 65, 45, 35][spell - 1] - 3) {
    g.lineStyle(
      3,
      [0x7affab, 0xbceaff, 0xff6047, 0xffdc84][spell - 1],
      fade,
    ).strokeCircle(a.x, a.y, 24 + u * 34);
  }
}
