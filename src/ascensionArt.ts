import type Phaser from "phaser";
import type { State } from "./world.ts";
import { rank } from "./realms.ts";
export const regalia = [
  "布衣",
  "青绶",
  "赤绶",
  "引灵",
  "碧环",
  "金轮",
  "双星",
  "星轨",
  "虚剑",
  "双剑",
  "莲华",
  "雷翎",
  "仙羽",
];
const colors = [
  0xffdb93, 0x6deddb, 0xff8260, 0xaaffef, 0x75f6e0, 0xffd263, 0xffa8d7,
  0x8ae5ff, 0xbaa2ff, 0xbdf9fe, 0xff98af, 0xafa6ff, 0xffdc76,
];
export function robe(
  g: Phaser.GameObjects.Graphics,
  s: State,
  x: number,
  y: number,
  t: number,
) {
  g.clear();
  const r = rank(s),
    c = colors[r];
  if (!r || !s.hp || s.trial) return;
  x = Math.round(x);
  y = Math.round(y) - 47;
  const wave = Math.sin(t / 320);
  if (r <= 2) {
    for (let i = 0; i < 12; i++)
      g.fillStyle(i % 4 ? c : 0xffeeb2).fillRect(
        x - 15 - i * 4,
        y + Math.round(Math.sin(t / 250 + i * 0.4) * 6) + i,
        5,
        6,
      );
    return;
  }
  if (r >= 4) g.lineStyle(3, c, 0.78).strokeCircle(x, y - 6, 42);
  if (r >= 5) g.lineStyle(1, 0xfff4cd).strokeCircle(x, y - 6, 47);
  for (let j = 0; j < (r < 6 ? 1 : r === 6 ? 2 : 5); j++) {
    const a = t / 960 + (j * 2 * Math.PI) / (r === 6 ? 2 : 5);
    const dx = Math.round(x + Math.cos(a) * 50),
      dy = Math.round(y - 6 + Math.sin(a) * 44);
    g.fillStyle(c)
      .fillRect(dx - 2, dy - 6, 4, 12)
      .fillRect(dx - 6, dy - 2, 12, 4)
      .fillStyle(0xffffff)
      .fillRect(dx - 2, dy - 2, 4, 4);
  }
  if (r < 8) return;
  for (const d of [-1, 1]) {
    if (r === 8 && d === 1) continue;
    if (r < 10) {
      const px = x + d * 51,
        py = y + Math.round(wave * 6);
      g.fillStyle(c)
        .fillRect(px - 3, py - 39, 7, 48)
        .fillRect(px - 10, py + 8, 21, 5)
        .fillRect(px - 2, py + 12, 5, 16)
        .fillStyle(0xffffff)
        .fillRect(px, py - 44, 3, 49);
    } else {
      for (let j = 0; j < 5; j++) {
        const len = (r === 12 ? 14 : 11) - j;
        for (let k = 0; k < len; k++) {
          const dx = x + d * (14 + k * 5),
            dy = y + 18 + j * 6 - Math.round(k * (5 - j * 1.2 + wave * 0.55));
          g.fillStyle(j % 2 ? 0xf6ffff : c, 0.9).fillRect(dx - 3, dy, 6, 8);
        }
      }
    }
  }
}
export function ascendArt(
  scene: Phaser.Scene,
  hero: Phaser.GameObjects.Sprite,
  s: State,
) {
  if (!hero) return;
  const g = scene.add.graphics(),
    c = colors[rank(s)];
  scene.tweens.addCounter({
    from: 0,
    to: 1,
    duration: 1250,
    onUpdate: (tween) => {
      const u = tween.getValue() ?? 0,
        x = hero.x,
        y = hero.y;
      g.clear()
        .lineStyle(5, c, 1 - u)
        .strokeEllipse(x, y, 50 + 220 * u, 10 + 55 * u);
      for (let j = 0; j < 18; j++) {
        const a = (j * Math.PI) / 9 + u * 2,
          dx = Math.round(x + Math.cos(a) * (38 + 70 * u)),
          dy = Math.round(y - 185 * u + Math.sin(a) * 20);
        g.fillStyle(j % 2 ? c : 0xfffde8, 1 - u * u)
          .fillRect(dx - 2, dy - 10, 4, 20)
          .fillRect(dx - 6, dy - 3, 12, 6);
      }
      g.fillStyle(c, 0.35 * (1 - u)).fillRect(
        x - 44 * (1 - u),
        0,
        88 * (1 - u),
        y,
      );
    },
    onComplete: () => g.destroy(),
  });
}
