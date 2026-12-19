// 以字符网格保存逐像素源稿，pixelart.py 统一输出无间隔图集。
import { writeFileSync } from "node:fs";
export function sheet(w, h, scale) {
  const colors = new Map(),
    frames = [];
  let image, seed;
  function start(pal) {
    image = Array.from({ length: h }, () => Array(w).fill("."));
    frames.push(image);
    seed = frames.length * 119;
    return pal.split(" ").map((hex) => {
      if (!colors.has(hex))
        colors.set(hex, String.fromCharCode(0x410 + colors.size));
      return colors.get(hex);
    });
  }
  const rand = (n) =>
    Math.floor(
      ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296) * n,
    );
  function dot(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (image[y] && x >= 0 && x < w) image[y][x] = c;
  }
  function rect(x, y, a, b, c) {
    for (let j = 0; j < b; j++)
      for (let i = 0; i < a; i++) dot(x + i, y + j, c);
  }
  function line(x, y, u, v, c) {
    const n = Math.ceil(Math.max(Math.abs(x - u), Math.abs(y - v), 1));
    for (let i = 0; i <= n; i++)
      dot(x + ((u - x) * i) / n, y + ((v - y) * i) / n, c);
  }
  function oval(x, y, a, b, c) {
    for (let j = -b; j <= b; j++) {
      const r = Math.round(a * Math.sqrt(1 - (j / b) ** 2));
      rect(x - r, y + j, r * 2 + 1, 1, c);
    }
  }
  function save(name) {
    const palette = Array.from(colors, ([hex, key]) => key + " = #" + hex);
    const rows = frames.flatMap((frame, i) => [
      "frame: f" + i,
      ...frame.map((row) => row.join("")),
    ]);
    writeFileSync(
      name + ".txt",
      ["scale: " + scale, "palette:", ...palette, ...rows, ""].join("\n"),
    );
  }
  return { start, rand, dot, rect, line, oval, save };
}
