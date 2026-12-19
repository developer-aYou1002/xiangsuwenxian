import type Phaser from "phaser";
import { tints } from "./treasures.ts";
import { position, membersOnField } from "./formation.ts";
import { alive } from "./followers.ts";
import type { State } from "./world.ts";
// 七列像素剪影，1 为主体，2 为高光。
const icons = [
  ["0002000", "0012100", "0012100", "0012100", "0211120", "0001000", "0002000"],
  ["0002000", "0011100", "0121110", "0121110", "0111110", "2111112", "0002000"],
  ["0222220", "0121110", "0112110", "0121110", "0101010", "0100000", "0200000"],
  ["0022200", "0001000", "1121111", "0121110", "0121110", "0011100", "0022200"],
  ["2200022", "2111112", "2112112", "2121212", "2211122", "2111112", "2200022"],
  ["0002000", "0101010", "0211120", "1121211", "0111110", "0022200", "0111110"],
  ["0200020", "1111111", "0121110", "0122210", "0111110", "0010100", "0100010"],
  ["0001100", "0012000", "0121000", "1122211", "0001210", "0002100", "0011000"],
  ["0022200", "0011100", "0121210", "0111110", "2111112", "0002000", "0001000"],
  ["0002000", "0021100", "0211110", "0002000", "0112110", "0001000", "0001000"],
  ["0211010", "2100121", "1002101", "1021201", "1012001", "1210012", "0101120"],
  ["2111112", "0102010", "0121210", "0102010", "0111110", "2111112", "0020200"],
];
export function floatTreasures(
  g: Phaser.GameObjects.Graphics,
  s: State,
  time: number,
) {
  for (const id of membersOnField(s)) {
    const i = s.destiny[id] - 1;
    if (i < 0 || (id ? !alive(s, id) : !s.hp)) continue;
    const spot = position(s, id),
      x = spot.x - 42,
      y = Math.round(spot.y - 96 + Math.sin(time / 340 + id) * 5);
    g.fillStyle(tints[i], 0.17).fillCircle(x + 10, y + 10, 16);
    for (const pass of [0, 1])
      icons[i].forEach((row, j) => {
        for (let k = 0; k < 7; k++)
          if (row[k] !== "0") {
            const color = row[k] === "2" ? 0xfffee5 : tints[i];
            g.fillStyle(pass ? color : 0x132235).fillRect(
              x + 3 * k + pass,
              y + 3 * j + pass,
              pass ? 3 : 5,
              pass ? 3 : 5,
            );
          }
      });
  }
}
