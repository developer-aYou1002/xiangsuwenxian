import type { State } from "./world.ts";
import { rank } from "./realms.ts";
import type Phaser from "phaser";
export const domain = () => ({ fieldArt: 0, echoes: 0, echoAt: 0 });
export const validDomain = (s: State) =>
  s.fieldArt <= 2 &&
  (!s.fieldArt || s.level >= 7) &&
  s.echoAt <= s.elapsedTicks &&
  (!s.echoAt || (s.level >= 6 && s.echoes > 0));
export const fields = ["收起领域", "万剑域", "玄水域"];
export function selectField(s: State, i: number) {
  if (s.level < 7 || !Number.isInteger(i) || !fields[i]) return false;
  s.fieldArt = i;
  return true;
}
export const copies = (s: State) => (s.level < 6 ? 0 : rank(s) >= 9 ? 2 : 1);
export function incarnate(s: State, atk: number) {
  const n = copies(s);
  if (!n || s.turn % 4 !== 0) return 0;
  s.echoes += n;
  s.echoAt = s.elapsedTicks;
  return Math.floor(atk * n * (s.fieldArt === 1 ? 1.05 : 0.65));
}
export function shelter(s: State, damage: number) {
  return s.fieldArt === 2 ? Math.ceil(damage * 0.88) : damage;
}
export function spiritArt(scene: Phaser.Scene) {
  const ring = scene.add.graphics();
  const echoes = [0, 1].map(() =>
    scene.add.sprite(0, 0, "idle").setOrigin(0.5, 0.9),
  );
  return (s: State, hero: Phaser.GameObjects.Sprite, target: number) => {
    const x = hero.x,
      y = hero.y,
      age = s.elapsedTicks - s.echoAt,
      u = age / 7;
    const tint = s.fieldArt === 1 ? 0xffc660 : 0x78efff;
    ring.clear();
    if (!s.trial && s.fieldArt && s.hp) {
      ring.lineStyle(3, tint, 0.72).strokeEllipse(x, y, 182, 36);
      for (let j = 0; j < 8; j++) {
        const a = (j * Math.PI) / 4 + s.elapsedTicks * 0.044,
          dx = x + 90 * Math.cos(a),
          dy = y + 18 * Math.sin(a);
        if (s.fieldArt === 1)
          ring
            .fillStyle(tint, 0.85)
            .fillTriangle(dx, dy - 22, dx - 3, dy, dx + 3, dy);
        else ring.lineStyle(3, tint, 0.65).strokeCircle(dx, dy - 6, 6);
      }
    }
    echoes.forEach((e, j) => {
      e.setVisible(!s.trial && !!s.echoAt && age < 7 && j < copies(s));
      if (e.visible)
        e.setTexture(hero.texture.key, hero.frame.name)
          .setDisplaySize(100, 100)
          .setTint(tint)
          .setAlpha(0.8 - u * 0.65)
          .setPosition(
            x + (target - x) * (0.13 + 0.79 * u),
            y - 36 - j * 58 + u * 35,
          );
    });
  };
}
