import { sheet } from "./grid.mjs";
const { start, rand, dot, rect, line, oval, save } = sheet(200, 150, 3);
const [sea, tide, sand, low, hill, rock, peak, snow, trees, deep, glow] = start(
  "164763 2f7382 e3c38a 79a074 487968 355968 88b1ac f3e5bc 265952 173443 466955",
);
rect(0, 0, 200, 150, sea);
for (let i = 0; i < 500; i++) rect(rand(200), rand(150), rand(7) + 1, 1, tide);
for (let y = 0; y < 150; y++) {
  const x = 3 + Math.sin(y * 0.12) * 9 + rand(4),
    r = 172 + Math.sin(y * 0.1) * 14 + rand(4);
  rect(x - 4, y, r + 8, 1, tide);
  rect(x, y, r, 1, sand);
  rect(x + 2, y, r - 5, 1, low);
}
for (let k = 0; k < 300; k++) {
  const x = 12 + rand(145),
    y = rand(150);
  oval(x, y, 3 + rand(6), 2 + rand(3), hill);
}
for (let y = 0; y < 150; y++) {
  const x = 96 + 17 * Math.sin(y / 11) + 8 * Math.sin(y / 5);
  rect(x, y, 9, 1, sand);
  rect(x + 1, y, 7, 1, tide);
  dot(x + rand(5), y, peak);
}
for (let i = 0; i < 125; i++) {
  const x = rand(183),
    y = rand(156);
  if (x > 82 && x < 120) continue;
  const h = 7 + rand(13);
  for (let j = 0; j < h; j++) {
    const r = Math.floor(0.64 * j);
    rect(x - r, y + j, r + 1, 1, j < h / 4 ? snow : peak);
    rect(x + 1, y + j, r + 1, 1, j < h / 4 ? peak : rock);
    dot(x + r + 1, y + j, deep);
  }
}
for (let k = 0; k < 145; k++) {
  const x = 10 + rand(158),
    y = rand(150);
  if (Math.abs(100 - x) < 17) continue;
  for (let j = 0; j < 6; j++)
    rect(x - Math.floor(j / 2), y + j, 1 + Math.floor(j / 2) * 2, 1, trees);
}
for (let j = 0; j < 10; j++) {
  const x = [50, 150, 150, 50][j % 4],
    y = 15 + 30 * Math.floor(j / 2);
  oval(x, y, 27, 8, trees);
  oval(x, y, 25, 7, glow);
}
save("chart");
