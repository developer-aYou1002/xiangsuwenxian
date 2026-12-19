import type Phaser from "phaser";
import type { State } from "./world.ts";
export function stageTrial(scene: Phaser.Scene) {
  const curtain = scene.add.graphics();
  const actor = () =>
    scene.add
      .sprite(0, 250, "idle")
      .setOrigin(0.5, 0.9)
      .setDisplaySize(192, 192);
  const self = actor(),
    foe = actor().setFlipX(true);
  const sparks = scene.add.graphics();
  return (s: State, hero: Phaser.GameObjects.Sprite) => {
    for (const obj of [curtain, self, foe, sparks]) obj.setVisible(!!s.trial);
    if (!s.trial) return;
    const u = s.beat % 10,
      heavy = s.beat % 30 >= 20;
    curtain.clear().fillStyle(0x171229, 0.94).fillRect(0, 0, 960, 320);
    sparks.clear();
    if (s.trial === 2) {
      foe.setVisible(false);
      self
        .setTexture(hero.texture.key, hero.frame.name)
        .setDisplaySize(182, 182)
        .setPosition(480, 280);
      const pulse = s.beat % 20,
        charge = pulse / 20,
        blue = 0x99daff;
      curtain
        .fillStyle(0x263455)
        .fillRect(195, 292, 570, 12)
        .fillStyle(0x7cfad8)
        .fillRect(195, 292, (570 * s.vital) / s.capacity, 12);
      for (let i = 0; i < 5; i++) {
        const x = 480 + (i - 2) * 175;
        curtain
          .fillStyle(0x534b86, 0.48)
          .fillEllipse(x, 8, 259, 60 + (i % 2) * 36);
      }
      const flash = pulse <= 3 && s.beat >= 20;
      for (let j = -1; j <= 1; j++) {
        const x = 480 + j * 205;
        let px = x,
          py = 20;
        for (let i = 1; i <= 9; i++) {
          const nx =
              x + ((480 - x) * i) / 9 + Math.sin(i * 38 + s.beat + j) * 23,
            ny = 20 + i * (flash ? 23 : 7 + 9 * charge);
          sparks
            .lineStyle(
              flash ? 10 : 5,
              flash ? 0xffffff : blue,
              flash ? 1 : 0.3 + charge * 0.7,
            )
            .lineBetween(px, py, nx, ny);
          px = nx;
          py = ny;
        }
      }
      sparks
        .lineStyle(6, s.counter ? 0x64ffda : 0xfcb25d)
        .strokeEllipse(480, 267, 375 - 190 * charge, 46);
      if (s.counter)
        sparks
          .fillStyle(blue, 0.25)
          .fillCircle(480, 191, 96)
          .lineStyle(4, blue)
          .strokeCircle(480, 191, 96);
      return;
    }
    [self, foe].forEach((obj, i) => {
      const x = i ? 666 : 294,
        color = i ? 0xff698b : 0x7cfad8;
      obj
        .setTexture(hero.texture.key, hero.frame.name)
        .setDisplaySize(192, 192)
        .setX(x + (i ? -1 : 1) * Math.max(0, 4 - u) * 26);
      if (i) obj.setTint(heavy ? 0xff627e : 0xb586e7);
      curtain
        .lineStyle(5, color, 0.6)
        .strokeEllipse(x, 251, 214, 36)
        .fillStyle(0x151426)
        .fillRect(x - 110, 63, 220, 12)
        .fillStyle(color)
        .fillRect(
          x - 110,
          63,
          220 * (i ? s.shadow / s.shadowMax : s.vital / s.capacity),
          12,
        );
    });
    if (heavy)
      sparks
        .lineStyle(5, s.counter ? 0x64ffda : 0xff4a66)
        .strokeCircle(s.counter ? 294 : 666, 164, 78 + u * 3);
    if (u < 4)
      sparks
        .lineStyle(7, 0xfff4ce)
        .lineBetween(355, 226 - u * 23, 580, 109 + u * 22);
  };
}
