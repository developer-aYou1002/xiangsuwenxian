import { sheet } from "../atlas/grid.mjs";
const { start, oval, dot, line, rect, save } = sheet(16, 16, 5);
const shades = [
  "8bd664",
  "ff8054",
  "626394",
  "b3e4f7",
  "d68ee8",
  "ee4646",
  "97dce5",
  "ffac4a",
  "e9c38b",
  "a99aff",
];
for (let i = 0; i < 10; i++) {
  const [ink, light, gold, body, shade] = start(
    "16314a fff8d5 ffcc55 " + shades[i] + " 395481",
  );
  const size = 2 + (i % 3);
  oval(9, 8, 6, size + 1, ink);
  oval(9, 8, 5, size, body);
  for (let j = 0; j < 5; j++) {
    rect(1 + j, 4 + j, 1, 9 - 2 * j, ink);
    if (j < 4) rect(2 + j, 5 + j, 1, 7 - j * 2, body);
  }
  line(7, 7 - size, 10, 7 - size, body);
  line(8, 7, 12, 7, light);
  dot(12, 8, ink);
  line(7, 8 + size, 10, 8 + size, shade);
  line(8, 9, 6, 11, gold);
  if (i > 6) line(12, 10, 15, 12, gold);
  if (i % 2) rect(8, 6, 2, 3, light);
}
for (let i = 0; i < 6; i++) {
  const [ink, green, leaf, lime, cream, flower] = start(
    "153840 27653b 6ba737 c4e945 fff8cb " +
      ["a7fa69", "f56770", "c4a3ff"][i % 3],
  );
  const grown = i >= 3;
  oval(8, 13, 6, 1, ink);
  for (let j = 0; j < (grown ? 3 : 1); j++) {
    const x = [8, 4, 12][j],
      y = grown ? 3 + j * 2 : 9;
    line(8, 13, x, y, ink);
    line(7, 12, x - 1, y, green);
    for (const d of [-1, 1]) {
      line(x, y + 3, x + d * 3, y + 1, ink);
      line(x, y + 2, x + d * 3, y, leaf);
      line(x + d, y + 1, x + d * 3, y, lime);
    }
    if (grown) {
      oval(x, y, 3, 2, green);
      oval(x, y - 1, 2, 2, flower);
      rect(x - 1, y - 2, 2, 2, cream);
    }
  }
}
save("life");
