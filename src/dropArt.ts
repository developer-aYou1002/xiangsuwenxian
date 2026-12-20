import type Phaser from "phaser";
import type { State, Event } from "./world.ts";
const colors = [
  0xd4d9d7, 0x84ef95, 0x69c4ff, 0xd398ff, 0xffbe44, 0xff645c, 0xffe594,
];
export function dropStyle(s: State, e: Event) {
  const gear = e.gear ? s.bag.find((g) => g.id === s.serial) : undefined;
  if (!gear && !e.loot) return;
  const rank = gear?.grade ?? 1;
  return {
    color: colors[rank],
    rank,
    name: e.gear ?? e.loot!,
    height: 53 + rank * 21,
  };
}
export function illuminate(
  scene: Phaser.Scene,
  x: number,
  style: NonNullable<ReturnType<typeof dropStyle>>,
) {
  const { color, rank, name, height } = style;
  const field = scene.add.container(Math.max(136, Math.min(820, x)), 263);
  const beam = scene.add.graphics();
  field.add(beam);
  for (let w = 21; w >= 3; w -= 3)
    beam
      .fillStyle(color, 0.06 + (21 - w) / 75)
      .fillTriangle(-w, 0, w, 0, 0, -height);
  beam.fillStyle(0xfffdea, 0.9).fillRect(-1, -height, 3, height);
  for (let i = 0; i < 1 + Math.floor(rank / 2); i++)
    beam
      .lineStyle(2, color, 1 - i * 0.18)
      .strokeEllipse(0, 0, 31 + i * 17, 10 + i * 4);
  const jewel = scene.add
    .rectangle(0, -24, 16, 16, color)
    .setAngle(45)
    .setStrokeStyle(3, 0xfff6d7);
  field.add(jewel);
  if (rank >= 3) {
    const text = scene.add
      .text(0, -height - 14, name, {
        fontFamily: "sans-serif",
        fontSize: "18px",
        color: "#" + color.toString(16),
        stroke: "#12212c",
        strokeThickness: 5,
      })
      .setOrigin(0.5);
    field.add(text);
    for (let j = 0; j < rank * 2; j++) {
      const a = (j * Math.PI) / rank;
      field.add(
        scene.add
          .rectangle(
            Math.cos(a) * 37,
            -height / 2 + Math.sin(a) * 40,
            5,
            9,
            j % 2 ? color : 0xfffbd8,
          )
          .setAngle(45),
      );
    }
  }
  const duration = rank >= 4 ? 1450 : 910;
  scene.tweens.add({ targets: jewel, y: -56, angle: 225, duration });
  scene.tweens.add({
    targets: field,
    alpha: 0,
    y: 237,
    delay: duration * 0.55,
    duration: duration * 0.45,
    onComplete: () => field.destroy(),
  });
}
