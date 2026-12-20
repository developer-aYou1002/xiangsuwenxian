import { activeRun, decree, realmAt } from "./season.ts";
import { paintTiles } from "./layout.ts";
import type Phaser from "phaser";
import type { State } from "./world.ts";
export function defenseArt(scene: Phaser.Scene) {
  const stage = scene.add.container(0, 0);
  const bg = scene.add.image(480, 160, "scenery", 2).setDisplaySize(960, 320);
  const g = scene.add.graphics();
  const hero = scene.add.sprite(163, 208, "idle");
  const team = Array.from({ length: 4 }, (_, i) =>
    scene.add.sprite(68 + (i % 2) * 40, 92 + i * 57, "cast1"),
  );
  const pack = Array.from({ length: 50 }, () => scene.add.sprite(0, 0, "mob"));
  const fx = scene.add.graphics();
  stage.add([bg, g, hero, ...team, ...pack, fx]);
  return (s: State, actor: Phaser.GameObjects.Sprite) => {
    stage.setVisible(!!s.venture);
    if (!s.venture) return;
    bg.setFrame(
      activeRun(s)
        ? realmAt(s.runWeek).scene
        : s.venture === 6
          ? [0, 6, 9][s.leg]
          : [0, 2, 4, 1, 7, 3, 0, 0][s.venture],
    );
    g.clear().fillStyle(0x0c203b, 0.35).fillRect(0, 0, 960, 320);
    paintTiles(g, s);
    if (activeRun(s)) {
      const k = decree(s);
      if (k === 0)
        for (const y of [66, 270])
          g.fillStyle(0x69e0bd, 0.14).fillRect(225, y - 20, 720, 40);
      if (k === 1 || k === 3) {
        const pct = (s.clockwise % (k === 1 ? 30 : 20)) / (k === 1 ? 30 : 20);
        g.fillStyle(0x122137, 0.9)
          .fillRect(228, 15, 714, 5)
          .fillStyle(k === 1 ? 0xff8547 : 0x85ffd9)
          .fillRect(228, 15, 714 * pct, 5);
      }
    }
    const t = s.clockwise;
    if (s.rampart && [1, 7].includes(s.venture)) {
      const tint = [0, 0xffce64, 0xff795c, 0x70ffba][s.stanceMode];
      g.lineStyle(4, tint, 0.7).strokeEllipse(120, 185, 210, 221);
      for (let j = 0; j < 8; j++) {
        const a = t * 0.035 + (j * Math.PI) / 4,
          x = 120 + 105 * Math.cos(a),
          y = 185 + 110 * Math.sin(a);
        g.fillStyle(tint, 0.85).fillTriangle(
          x - 8,
          y + 6,
          x + 8,
          y + 6,
          x,
          y - 10,
        );
      }
    }
    if (s.venture === 3) {
      const x = 36 + s.depth * 54 + Math.min(50, t);
      g.fillStyle(0x331d28)
        .fillRect(x - 3, 244, 64, 34)
        .fillStyle(0xb15b31)
        .fillRect(x, 247, 58, 27);
      g.fillStyle(0xffdb80)
        .fillRect(x - 3, 245, 64, 4)
        .fillRect(x + 24, 250, 8, 21);
      for (const dx of [10, 46])
        g.fillStyle(0x221520)
          .fillCircle(x + dx, 278, 9)
          .fillStyle(0xffc56a)
          .fillCircle(x + dx, 278, 4);
      g.fillStyle(0xffd06a).fillRect(x, 236, (58 * s.wagon) / s.fortMax, 5);
    }
    hero
      .setTexture(actor.texture.key, actor.frame.name)
      .setDisplaySize(138, 138)
      .setPosition(165 + (t % 6 < 2 ? 13 : 0), 178);
    team.forEach((a, k) => {
      const id = s.partyIds[k];
      a.setVisible(!!id);
      if (id)
        a.setTexture(
          "cast" + (1 + Math.floor((id - 1) / 4)),
          ((id - 1) % 4) + ((t + k) % 6 < 2 ? 12 : 0),
        ).setDisplaySize(80, 80);
    });
    g.fillStyle(0x70f9db, 0.68).fillRect(220, 47, 4, 245);
    g.fillStyle(0x151832)
      .fillRect(24, 298, 183, 9)
      .fillStyle(0x70f9db)
      .fillRect(24, 298, (183 * s.fort) / s.fortMax, 9);
    fx.clear();
    let closest = 999,
      target = 160;
    pack.forEach((a, i) => {
      const hp = s.swarm[i];
      a.setVisible(!!hp);
      if (!hp) return;
      const y = 66 + (i % 5) * 51,
        x = 229 + s.march[i] + Math.floor(i / 5) * 2;
      const contact = !s.march[i] && (t + i) % 10 < 4;
      a.setTexture(
        contact ? "strike" : "mob",
        activeRun(s)
          ? realmAt(s.runWeek).foes[i % 3]
          : s.packs[i % 5] === 1
            ? 1
            : s.packs[i % 5] === 2
              ? 4
              : [1, 0, 2, 4, 6, 5][i % 6],
      )
        .setPosition(
          x - (contact ? 13 : 0),
          y + (s.freeze > 58 ? 0 : Math.sin(t * 0.68 + i) * 3),
        )
        .setDisplaySize(63, 63);
      if (decree(s) === 2 && s.freeze <= 58)
        fx.lineStyle(2, 0x9dedff, 0.8).strokeEllipse(x, y, 54, 49);
      if (s.freeze > 58) a.setTint(0x72d9ff);
      else a.clearTint();
      if (x < closest) {
        closest = x;
        target = y;
      }
      fx.fillStyle(0x221822)
        .fillRect(x - 15, y - 26, 30, 3)
        .fillStyle(0xff8862)
        .fillRect(x - 15, y - 26, (30 * hp) / s.mobMax, 3);
    });
    if (t % 6 <= 2 && t)
      fx.lineStyle(4, 0xffe392).lineBetween(192, 166, closest, target);
    if (s.blast >= 59)
      for (let j = 0; j < 5; j++)
        fx.lineStyle(6, 0xffd064, 0.85).lineBetween(
          200,
          180,
          245 + (66 - s.blast) * 90,
          55 + j * 52,
        );
    if (s.freeze >= 59) fx.fillStyle(0x7cdeff, 0.14).fillRect(220, 0, 740, 320);
  };
}
