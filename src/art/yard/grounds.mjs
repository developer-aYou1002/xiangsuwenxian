import { sheet } from "../atlas/grid.mjs";
const { start, dot, rect, line, oval, save } = sheet(256, 144, 2);
const palette =
  "9cd9cf ffe9ac fff6d3 65aaa2 427f81 275660 172d3e 214a43 347355 60974e 96c65b c9da68 795646 b68055 dca668 ffda87 b24e3d ef7350 98dfac 266378 319597 55c3b7 9cedcb 334960 527289 9eb4ac b35374 ee8794 ffc3ac";
for (let stage = 1; stage <= 3; stage++) {
  const [
    sky,
    haze,
    cream,
    far,
    mid,
    deep,
    ink,
    pine,
    fern,
    grass,
    lime,
    bud,
    bark,
    oak,
    path,
    gold,
    rust,
    red,
    mint,
    lake,
    sea,
    aqua,
    foam,
    tile,
    slate,
    moss,
    plum,
    rose,
    pink,
  ] = start(palette);
  // Keep the same garden through each expansion.
  let seed = 94;
  const rnd = (n) =>
    Math.floor(
      ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296) * n,
    );
  rect(0, 0, 256, 68, sky);
  rect(0, 22, 256, 36, haze);
  oval(58, 18, 12, 12, cream);
  for (let i = 0; i < 28; i++) rect(rnd(256), rnd(25), rnd(40), 1, cream);
  for (const [layer, col] of [far, mid, deep].entries())
    for (let i = 0; i < 18; i++) {
      const x = rnd(266),
        top = 5 + layer * 10 + rnd(17);
      for (let y = top; y < 65; y++) {
        const r = Math.floor((y - top) * 0.56) + rnd(3);
        rect(x - r, y, r * 2 + 2, 1, col);
        rect(
          x - r,
          y,
          Math.ceil(r * 0.55),
          1,
          layer ? [far, mid][layer - 1] : sky,
        );
      }
    }
  for (let k = 0; k < 70; k++)
    rect(rnd(256), rnd(21) + 15, rnd(24) + 2, 1, k % 2 ? far : haze);
  function foliage(x, y, r, tones) {
    for (let j = 0; j < 20; j++) {
      const a = x + rnd(r * 2) - r,
        b = y + rnd(r) - r / 2;
      oval(a, b, 3 + rnd(6), 2 + rnd(3), tones[0]);
      oval(a, b - 2, 3 + rnd(5), 2, tones[1]);
      for (let i = 0; i < 7; i++)
        rect(a + rnd(11) - 5, b - 2 - rnd(4), 1 + rnd(3), 1, tones[2]);
    }
  }
  for (let i = 0; i < 24; i++)
    foliage(rnd(256), 50 + rnd(9), 10, [pine, fern, grass]);
  rect(0, 59, 256, 85, grass);
  for (let i = 0; i < 580; i++)
    oval(
      rnd(256),
      59 + rnd(86),
      rnd(10),
      rnd(3),
      [fern, grass, lime, grass][rnd(4)],
    );
  for (let i = 0; i < 1100; i++) {
    const x = rnd(256),
      y = rnd(84) + 60;
    rect(x, y, 2, 1, rnd(3) ? lime : bud);
    dot(x + 1, y - 1, rnd(4) ? grass : cream);
  }
  function tree(x, y, flower) {
    oval(x, y, 17, 4, fern);
    const tones = flower ? [plum, rose, pink] : [pine, fern, lime];
    for (let j = 0; j < 6; j++) {
      const dx = x + rnd(35) - 17,
        dy = y - 19 - rnd(16);
      for (let k = -2; k <= 2; k++)
        line(x + k, y, dx + k, dy, k === -2 ? oak : ink);
      foliage(dx, dy, 12, tones);
    }
  }
  for (const x of [5, 34, 72, 179, 217, 249])
    tree(x, 59 + rnd(7), x === 34 || x === 217);
  function fence(x, y, w) {
    for (const j of [4, 8]) {
      rect(x, y + j, w, 3, bark);
      rect(x, y + j, w, 1, path);
    }
    for (let u = x; u <= x + w; u += 9) {
      rect(u, y, 3, 13, ink);
      rect(u, y, 2, 12, oak);
      rect(u, y, 3, 2, gold);
    }
  }
  fence(0, 58, 86);
  fence(168, 58, 90);
  for (let j = 66; j < 146; j++) {
    const c = 126 + Math.round(Math.sin(j / 13) * 7);
    rect(c - 13 - rnd(4), j, 31 + rnd(4), 1, path);
    for (let i = 0; i < 7; i++)
      rect(c + rnd(26) - 13, j, 2, 1, rnd(2) ? gold : oak);
    if (j % 7 === 1) {
      oval(c + rnd(8) - 4, j, 8, 3, oak);
      oval(c + rnd(8) - 4, j - 1, 7, 2, haze);
    }
  }
  // Lotus pond and jetty.
  for (const [a, b, c] of [
    [48, 24, fern],
    [45, 22, bark],
    [44, 20, gold],
    [43, 19, lake],
    [41, 17, sea],
    [38, 14, aqua],
  ])
    oval(52, 108, a, b, c);
  for (let i = 0; i < 65; i++)
    rect(20 + rnd(60), 97 + rnd(22), rnd(7) + 1, 1, rnd(2) ? foam : sea);
  for (let i = 0; i < 28; i++) {
    const u = i * 0.28,
      x = 52 + Math.round(45 * Math.cos(u)),
      y = 108 + Math.round(20 * Math.sin(u));
    oval(x, y, 4, 3, deep);
    oval(x - 1, y - 1, 3, 2, moss);
    if (i % 3 === 0) oval(x - 4, y - 1, 3, 2, lime);
  }
  for (const [x, y] of [
    [24, 108],
    [40, 97],
    [64, 119],
    [75, 102],
    [31, 115],
  ]) {
    oval(x, y, 5, 2, fern);
    oval(x, y - 1, 4, 2, lime);
    oval(x, y - 3, 2, 1, rose);
    dot(x, y - 5, cream);
  }
  for (let i = 0; i < 9; i++) {
    rect(81 + i * 4, 102, 4, 12, bark);
    rect(81 + i * 4, 101, 3, 11, path);
    rect(81 + i * 4, 101, 3, 1, gold);
  }
  // Three herb beds and the paddock.
  for (let i = 0; i < 3; i++) {
    const y = 77 + i * 12;
    rect(156, y, 43, 11, bark);
    rect(156, y, 43, 2, gold);
    for (let j = 0; j < 55; j++) rect(157 + rnd(39), y + 2 + rnd(8), 2, 1, oak);
  }
  rect(206, 78, 46, 37, lime);
  fence(205, 71, 45);
  fence(205, 106, 45);
  for (const x of [205, 250]) rect(x, 78, 2, 38, bark);
  for (let i = 0; i < 30; i++) rect(209 + rnd(39), 84 + rnd(19), 2, 1, grass);
  for (const x of [10, 240]) tree(x, 142, true);
  for (let i = 0; i < 35; i++)
    foliage(rnd(2) ? rnd(85) : 175 + rnd(85), 145, 8, [pine, fern, lime]);
  // Layered upturned tiled roofs, lattice windows and paper lanterns.
  function pavilion(x, y, w, h, roof) {
    rect(x - w - 3, y - 2, w * 2 + 7, 6, ink);
    rect(x - w - 2, y - 3, 2 * w + 5, 3, moss);
    rect(x - w, y - h, 2 * w + 1, h - 3, bark);
    for (let a = x - w + 3; a < x + w - 4; a += 10) {
      rect(a, y - h + 3, 8, h - 9, gold);
      rect(a, y - h + 3, 8, 3, path);
      for (let j = 2; j < 8; j += 3) rect(a + j, y - h + 3, 1, h - 9, rust);
      rect(a, y - 12, 8, 1, rust);
    }
    rect(x - 6, y - h + 2, 13, h - 4, ink);
    rect(x, y - h + 3, 1, h - 4, oak);
    for (let k = 0; k < 3; k++)
      rect(x - 8 - k * 2, y - 1 + k * 2, 17 + k * 4, 2, k % 2 ? slate : moss);
    for (const a of [x - w, x + w - 2, x - 9, x + 7]) {
      rect(a, y - h, 3, h - 2, rust);
      rect(a, y - h, 1, h - 2, red);
      rect(a, y - 6, 3, 2, gold);
    }
    for (let j = 0; j < roof; j++) {
      const span = Math.round(w * 0.45 + ((w * 0.55 + 9) * j) / roof);
      rect(x - span, y - h - roof + j, span * 2 + 1, 3, j % 4 ? tile : slate);
      if (j % 4 === 1)
        for (let k = -span; k < span; k += 5)
          dot(x + k, y - h - roof + j, moss);
    }
    for (const d of [-1, 1]) {
      for (let j = 0; j < w + 11; j++) {
        const yy = y - h - Math.round(6 * Math.pow(j / (w + 10), 5));
        rect(x + j * d, yy, 1, 5, ink);
        dot(x + j * d, yy, j % 4 ? slate : gold);
        dot(x + j * d, yy + 4, bark);
      }
      line(x, y - h - roof, x + d * (w + 9), y - h - 6, moss);
      line(
        x,
        y - h - roof - 1,
        x + d * Math.floor(w * 0.48),
        y - h - roof - 1,
        gold,
      );
      const a = x + d * (w + 2);
      rect(a, y - h, 1, 16, gold);
      oval(a, y - h + 8, 3, 4, rust);
      oval(a, y - h + 7, 2, 3, red);
      rect(a - 1, y - h + 6, 2, 4, gold);
    }
    rect(x - 5, y - h + 1, 11, 4, oak);
    rect(x - 4, y - h + 1, 9, 3, deep);
    rect(x - 2, y - h + 2, 5, 1, gold);
  }
  if (stage >= 2) for (const x of [83, 173]) pavilion(x, 67, 16, 18, 11);
  if (stage >= 3) pavilion(128, 41, 20, 16, 13);
  pavilion(128, 74, stage === 1 ? 24 : 31, 24, stage === 1 ? 16 : 20);
}
save("grounds");
