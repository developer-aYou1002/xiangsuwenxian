import type Phaser from "phaser";
import type { Event } from "./world.ts";
export function impact(e: Event) {
  const crit = e.type === "hit" && !!e.critical && e.amount > 0;
  return {
    crit,
    size: crit ? (e.actor ? 23 : 32) : e.actor ? 17 : 22,
    color:
      e.type === "hurt"
        ? "#ff967b"
        : crit
          ? "#ffcc54"
          : e.actor
            ? "#affff1"
            : "#fff6ce",
  };
}
export function knockout(scene: Phaser.Scene, x: number) {
  const ring = scene.add.graphics();
  scene.tweens.addCounter({
    from: 0,
    to: 1,
    duration: 350,
    onUpdate: (t) => {
      const u = t.getValue() ?? 0;
      ring
        .clear()
        .lineStyle(4, 0xffe5ac, 1 - u)
        .strokeEllipse(x, 259, 140 * u + 12, 46 * u);
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4,
          r = 22 + u * 55;
        ring
          .fillStyle(i % 2 ? 0x7ef4e0 : 0xffdf93, 1 - u)
          .fillRect(x + r * Math.cos(a), 206 + r * Math.sin(a), 8, 7);
      }
    },
    onComplete: () => ring.destroy(),
  });
}
