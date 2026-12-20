import { shades } from "./variants.ts";
import type Phaser from "phaser";
import type { State } from "./world.ts";
// 耳、角、翎羽与尾巴沿用同一像素网格。进化后放大并增加灵环。
export const patterns = [
  [
    "....gg.gg",
    ".....ggg.",
    "..g..g...",
    "g..ggggg.",
    "gggwwgkgg",
    ".gggggww.",
    "..g..g...",
  ],
  [
    "....g..g.",
    "....gggg.",
    "g...ggkg.",
    "ggggggwwg",
    ".ggggww..",
    "..g..g...",
  ],
  [
    "....w....",
    "...ggg...",
    "..gwwwg..",
    "..gwkwg..",
    "..gwwwg..",
    "...ggg...",
    "..g.g.g..",
  ],
  [
    "...g.g.g.",
    "...gg.gg.",
    "....gggg.",
    ".....gkgg",
    ".gggggw..",
    "..gwgg...",
    "..g..g...",
  ],
  [
    "..gggg...",
    "..gwwgg..",
    ".gggggggg",
    "ggwggwgkg",
    ".wwwwww..",
    "..g..g...",
  ],
  [
    ".w....gg.",
    ".ww..wwgg",
    ".www.wkwg",
    "..gwww...",
    "ggwwww...",
    "...g.....",
    "....g....",
  ],
  [
    "..w......",
    "..ww..g..",
    "g.wwgggg.",
    "gggwggkkw",
    "..ggwww..",
    ".g..gg...",
  ],
  [
    "...g...w.",
    "..gg..wg.",
    "...ggggg.",
    "g.wgggkwg",
    "ggggwggg.",
    ".gwggwg..",
    "..g..g...",
  ],
];
export const colors = [
  0x84e871, 0x9facf9, 0xffde64, 0x77ffed, 0x8ab999, 0xf67958, 0x8ed1ff,
  0xb38af5,
];
export function drawBeast(
  g: Phaser.GameObjects.Graphics,
  s: State,
  x: number,
  y: number,
) {
  const i = s.spirit - 1,
    r = s.evolution[i],
    scale = 3 + r,
    color = s.mutation[i] ? shades[s.variantKind[i]] : colors[i];
  if (r) g.lineStyle(2, color, 0.75).strokeEllipse(x, y + 10, 34 + 8 * r, 8);
  for (const outline of [true, false])
    patterns[i].forEach((row, j) => {
      for (let k = 0; k < row.length; k++) {
        const c = row[k];
        if (c === ".") continue;
        const pad = Number(outline);
        g.fillStyle(
          outline || c === "k" ? 0x172138 : c === "w" ? 0xffffe4 : color,
        ).fillRect(
          Math.round(x) + (k - 4) * scale - pad,
          Math.round(y) + (j - 4) * scale - pad,
          scale + 2 * pad,
          scale + 2 * pad,
        );
      }
    });
}
