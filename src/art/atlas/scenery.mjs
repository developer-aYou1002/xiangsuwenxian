import { sheet } from "./grid.mjs";
const { start, rand, dot, rect, line, oval, save } = sheet(300, 100, 1);
// 天顶、天际、日月、远山、近山、林、剪影、路面、高光、点景
const skies = [
  "4ea8ad a7daba fff4b3 78b8a4 458c82 286458 142f38 568475 9fb877 ffc764",
  "535d9d ffbe88 fff3cd c18989 855f7b 4a4462 23273c 756378 d4a382 ef6255",
  "353865 e17d64 ffd085 a55664 6f425a 443047 211e31 604456 b48466 fb553b",
  "1c315c 94c3db d5faff 658ba9 3f627e 2e455c 121f39 3e526f 81a5bd 66fafa",
  "241746 995eaa aefdf1 724582 4a336d 322455 18162c 473768 9a6daf 54fcca",
  "82414b febd68 ffeab6 cb7658 924646 5c3440 2c2334 82534b e79862 e94937",
  "467bb6 d5f6ff ffffff a5cde2 6186ad 37507c 1e3359 7297be d4f2ff 9ae2fd",
  "461934 f88039 ffd66d b54238 792938 4a2131 230f24 522436 a94335 ff7632",
  "0c384f 218a97 aff2dd 196e83 225574 133856 09223e 2a526e 5da4a4 ffbd62",
  "6650a5 f6bfc4 fff6ba c092bf 846ca3 564782 2b2856 826fa8 f8daa7 ffc049",
];
for (const [i, pal] of skies.entries()) {
  const [top, sky, sun, far, mid, wood, ink, road, lit, fire] = start(pal);
  rect(0, 0, 300, 100, top);
  for (let x = 0; x < 300; x++)
    for (let y = 3; y < 64; y++)
      if (y > 23 + rand(3) - 1 + 6 * Math.sin(x * 0.031)) dot(x, y, sky);
  const moon = 70 + rand(156);
  oval(moon, 25, 14, 14, sun);
  for (let k = 0; k < 43; k++) {
    const x = rand(300),
      y = rand(42);
    rect(x, y, rand(44) + 6, 1, y < 16 ? far : sky);
    if (k % 4 === 0) rect(x + 6, y - 2, rand(21) + 3, 2, far);
  }
  for (let layer = 0; layer < 2; layer++) {
    for (let k = 0; k < 13; k++) {
      const x = rand(330) - 15,
        y = rand(26) + 10 + 17 * layer,
        r = rand(26) + 17;
      for (let j = 0; j < 70 - y; j++) {
        const dx = Math.round(r * Math.pow(j / (68 - y), 0.95)) + rand(3);
        rect(x - dx, y + j, dx * 2 + 1, 1, layer ? mid : far);
        rect(
          x - dx,
          y + j,
          Math.floor(dx * 0.6) + rand(3),
          1,
          i === 6 && j < 11 + rand(7) ? sun : layer ? far : sky,
        );
      }
    }
    for (let k = 0; k < 60; k++)
      rect(
        rand(300),
        rand(11) + 42 + layer * 12,
        rand(35),
        1,
        layer ? far : sky,
      );
  }
  function pine(x, y, h) {
    rect(x - 1, y - h, 2, h, ink);
    for (let j = 1; j < h * 0.87; j++) {
      const r = Math.floor((j % 8) * 0.6 + j * 0.12) + rand(3);
      rect(x - r, y - h + j, r * 2 + 1, 1, wood);
      rect(x - r, y - h + j, rand(r + 1), 1, i === 6 ? lit : mid);
    }
  }
  function temple(x, y, r, n) {
    for (let k = 0; k < n; k++) {
      const a = r - k * 2;
      rect(x - a, y - 11, a * 2, 12, wood);
      for (let j = -a + 2; j < a - 1; j += 4)
        rect(x + j, y - 8, 2, 6, rand(4) ? ink : fire);
      for (let t = 0; t < 7; t++) {
        const l = a + 6 - t * 2;
        rect(x - l, y - 10 - t, 2 * l + 1, 1, t === 6 ? lit : ink);
        for (const d of [-1, 1])
          line(x + d * l, y - 10 - t, x + d * (l + 3), y - 13 - t, wood);
      }
      rect(x - a - 6, y - 10, 2 * a + 13, 1, lit);
      for (const d of [-1, 1]) rect(x + d * (a + 2), y - 9, 2, 4, fire);
      y -= 15;
    }
    rect(x - 1, y - 7, 2, 8, ink);
  }
  function sword(x, y, h) {
    const d = rand(19) - 9;
    for (let j = 0; j < 5; j++)
      line(x + j, y, x + d + j, y - h, j === 0 ? lit : j === 1 ? mid : wood);
    line(x + d + 2, y - h, x + d + 3, y - h - 11, ink);
    rect(x + d - 6, y - h, 17, 3, ink);
    rect(x + d - 5, y - h, 14, 1, fire);
  }
  for (let k = 0; k < 34; k++) pine(rand(300), 69, 7 + rand(17));
  if (i === 0 || i === 1) {
    temple(43, 67, 21, 1);
    temple(214, 62, 16, i + 1);
    temple(257, 65, 23, 1);
  }
  if (i === 0)
    for (const x of [9, 16, 30, 271, 285, 296]) {
      rect(x, 0, 4, 73, wood);
      rect(x, 0, 1, 72, lit);
      for (let y = rand(17); y < 70; y += 19) {
        rect(x - 1, y, 6, 2, ink);
        for (let k = 0; k < 14; k++)
          line(x, y, x + rand(38) - 19, y - rand(14), k % 2 ? wood : mid);
      }
    }
  if (i === 1 || i === 6 || i === 9)
    for (const x of [10, 30, 273, 295]) pine(x, 72, 44 + rand(25));
  if (i === 2 || i === 5) {
    for (let x = 0; x < 300; x += 6) {
      const y = 51 + rand(7);
      if (i === 2) {
        rect(x, y, 5, 18, wood);
        rect(x, y, 1, 18, mid);
        line(x, y, x + 2, y - 4, ink);
      }
      if (x % 42 === 0) {
        const h = rand(25) + 23;
        rect(x, 69 - h, 2, h, ink);
        for (let j = 1; j <= 22; j++)
          rect(
            x - j,
            69 - h + Math.sin(j / 4) * 2,
            1,
            15 - j * 0.5,
            j % 5 ? fire : mid,
          );
      }
    }
    if (i === 2) {
      temple(49, 66, 15, 3);
      temple(250, 66, 15, 3);
    }
  }
  if ([3, 5].includes(i))
    for (let k = 0; k < 23; k++) {
      const x = rand(300);
      sword(x, 68, (x < 55 || x > 246 ? 22 : 6) + rand(i === 3 ? 29 : 12));
    }
  if (i === 4 || i === 9) {
    for (const x of [80, 220]) {
      rect(x - 5, 19, 10, 51, ink);
      rect(x - 4, 20, 3, 49, wood);
      for (let y = 28; y < 61; y += 11) rect(x - 6, y, 12, 2, lit);
    }
    for (const y of [16, 25]) {
      rect(63, y, 174, 4, ink);
      rect(63, y, 174, 1, lit);
    }
    for (let x = 55; x < 246; x++) {
      const y = 15 - ((x - 150) / 32) ** 2;
      rect(x, y, 1, 5, wood);
      dot(x, y, lit);
    }
    for (const x of [69, 95, 205, 231]) {
      rect(x, 26, 1, 10, ink);
      oval(x, 36, 3, 5, fire);
    }
    if (i === 9) {
      temple(150, 61, 20, 3);
      for (let k = 0; k < 23; k++)
        oval(rand(300), 64 + rand(7), rand(16) + 9, 5, sun);
    }
  }
  if (i === 6) {
    temple(208, 62, 17, 2);
    for (let j = 0; j < 320; j++) dot(rand(300), rand(65), sun);
  }
  if (i === 7) {
    for (let y = 0; y < 52; y++) {
      const r = 21 + y * 1.45,
        x = 139;
      rect(x - r, 16 + y, 2 * r, 1, wood);
      for (let j = 0; j < 6; j++)
        rect(
          x + (j - 2.5) * r * 0.36 + Math.sin(y * 0.42 + j) * 4,
          16 + y,
          rand(4) + 2,
          1,
          j % 2 ? fire : mid,
        );
    }
    for (let j = 0; j < 240; j++)
      dot(110 + rand(58), rand(18), j % 4 ? fire : sun);
  }
  if (i === 8) {
    temple(150, 64, 19, 3);
    temple(96, 67, 17, 2);
    temple(205, 67, 17, 2);
    for (const x of [8, 26, 50, 249, 279, 293])
      for (let j = 0; j < 13; j++) {
        const y = rand(30) + 28,
          a = x + rand(33) - 16,
          c = j % 2 ? fire : mid;
        line(x, 68, a, y, c);
        rect(a - 1, y - 6, 3, 8, c);
      }
    for (let j = 0; j < 65; j++) dot(rand(300), rand(50), sun);
  }
  rect(0, 66, 300, 34, wood);
  rect(0, 68, 300, 19, road);
  for (let y = 69; y < 89; y += 5) {
    rect(0, y, 300, 1, mid);
    for (let x = rand(26); x < 300; x += 20 + rand(22)) {
      rect(x, y, 2, 5, wood);
      rect(x + 2, y + 1, 6 + rand(18), 1, lit);
    }
  }
  rect(0, 88, 300, 2, ink);
  for (let k = 0; k < 195; k++) {
    const x = rand(300),
      y = 89 + rand(12);
    rect(x, y, rand(14) + 3, 3, ink);
    line(x, y, x + rand(10) - 5, y - rand(6), k % 4 ? wood : lit);
    if (k % 7 === 0) rect(x, y - 3, 2, 2, fire);
  }
}
save("scenery");
