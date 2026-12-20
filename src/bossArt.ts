import type Phaser from "phaser";
import type { State } from "./world.ts";
export function bossStage(s: State, p: number) {
  const entry = s.enemy && p < 6 ? (1 - p / 6) ** 2 : 0;
  const rage = !!s.enemy && (s.furious || s.round >= 18);
  const charge =
    s.enemy && !s.interrupted && p >= 7 && p < 16 ? (p - 7) / 9 : 0;
  return { entry, rage, charge };
}
type Sprite = Phaser.GameObjects.Sprite;
export function bossAura(
  g: Phaser.GameObjects.Graphics,
  s: State,
  a: { mob: Sprite; p: number; clock: number },
) {
  const { entry, rage, charge } = bossStage(s, a.p),
    m = a.mob;
  m.y -= entry * 100;
  m.angle += entry * 18 - charge * 6;
  const c = rage ? 0xff4b35 : s.ward ? 0x87ecff : 0xffcb75;
  if (entry) {
    g.lineStyle(4, c, 1 - entry).strokeEllipse(m.x, 270, 170 * entry + 40, 35);
    for (let j = -3; j <= 3; j++)
      g.fillStyle(c, entry).fillRect(m.x + j * 18, 40, 4, 192);
  }
  if (rage) {
    for (let j = 0; j < 19; j++) {
      const t = (a.clock / 750 + j * 0.37) % 1;
      g.fillStyle(j % 2 ? c : 0xffad32, 1 - t).fillTriangle(
        m.x - 86 + j * 10,
        262 - t * 112,
        m.x - 78 + j * 10,
        262 - t * 112,
        m.x - 80 + j * 10,
        231 - t * 133,
      );
    }
  }
  if (!charge) return;
  g.lineStyle(3, c, 0.45 + charge * 0.5).strokeEllipse(
    m.x,
    268,
    186 - 72 * charge,
    34,
  );
  for (let i = 0; i < 10; i++) {
    const angle = i * 0.628 + a.clock / 250,
      r = 119 - charge * 83;
    g.fillStyle(c, 0.85).fillRect(
      m.x + Math.cos(angle) * r,
      m.y + Math.sin(angle) * r * 0.78,
      5,
      5,
    );
  }
}
// 击破后用独立残影延续退场，下一波无需等待动画。
export function shatter(scene: Phaser.Scene, m: Sprite) {
  const ghost = scene.add
    .image(m.x, m.y, m.texture.key, m.frame.name)
    .setDisplaySize(m.displayWidth, m.displayHeight);
  scene.tweens.add({
    targets: ghost,
    y: m.y + 38,
    angle: 26,
    alpha: 0,
    duration: 420,
    onComplete: () => ghost.destroy(),
  });
  const flecks = scene.add.graphics();
  scene.tweens.addCounter({
    from: 0,
    to: 1,
    duration: 540,
    onUpdate: (t) => {
      const u = t.getValue() ?? 0;
      flecks.clear();
      for (let i = 0; i < 35; i++) {
        const x = m.displayWidth * 0.33 * Math.sin(i * 17);
        flecks
          .fillStyle(i % 3 ? 0xffc975 : 0xfff9e3, 1 - u)
          .fillRect(
            ghost.x + x * (1 + u),
            ghost.y + 40 - (i % 6) * 14 - u * (80 + i * 3),
            5,
            7,
          );
      }
    },
    onComplete: () => flecks.destroy(),
  });
}
