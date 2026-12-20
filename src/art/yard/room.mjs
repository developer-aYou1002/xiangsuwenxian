import { sheet } from "../atlas/grid.mjs";
const palette =
  "231e30 44293a 774336 a85f3c dc9051 f6ca80 fff3bc 762438 dd4940 ef7850 275057 488f88 80d5bc c6ebc4 2e6949 619549 9cc655 47668a 99bed3 e69cba";
{
  const { start, rect, line, oval, save, rand } = sheet(192, 120, 2);
  const [
    ink,
    dark,
    wood,
    oak,
    tan,
    gold,
    white,
    maroon,
    red,
    orange,
    sea,
    teal,
    aqua,
    mint,
  ] = start(palette);
  rect(0, 0, 192, 120, ink);
  rect(4, 4, 184, 46, wood);
  for (let x = 6; x <= 183; x += 7) {
    rect(x, 7, 6, 36, oak);
    rect(x, 7, 1, 36, tan);
  }
  for (let i = 0; i < 13; i++) {
    let y = 44 + 6 * i;
    rect(4, y, 184, 5, oak);
    rect(4, y, 184, 1, tan);
    for (let k = 0; k < 22; k++)
      rect(6 + rand(170), y + 1 + rand(4), rand(12), 1, rand(3) ? wood : tan);
    for (let x = 10 + rand(37); x < 188; x += 41) rect(x, y, 1, 5, dark);
  }
  for (const x of [42, 150]) {
    rect(x - 25, 7, 51, 31, dark);
    rect(x - 23, 9, 47, 26, gold);
    rect(x - 21, 10, 43, 23, mint);
    oval(x + 5, 16, 5, 5, white);
    for (let i = -21; i <= 21; i++) {
      const y = Math.floor(22 + 4 * Math.sin(i * 0.19));
      rect(x + i, y, 1, 33 - y, aqua);
      rect(
        x + i,
        26 + Math.floor(4 * Math.sin(i * 0.22)),
        1,
        7 - Math.floor(4 * Math.sin(i * 0.22)),
        teal,
      );
    }
    for (let a = -20; a <= 20; a += 10) rect(x + a, 9, 1, 25, dark);
    for (const y of [15, 28]) rect(x - 21, y, 43, 1, dark);
    rect(x - 26, 34, 53, 3, ink);
    rect(x - 26, 34, 53, 1, tan);
  }
  for (const x of [6, 70, 118, 182]) {
    rect(x - 3, 3, 7, 43, dark);
    rect(x - 2, 5, 4, 37, maroon);
    rect(x - 1, 6, 1, 36, orange);
    rect(x - 4, 40, 9, 2, gold);
    rect(x - 4, 43, 9, 3, ink);
  }
  for (const x of [17, 171]) {
    rect(x, 5, 1, 26, gold);
    oval(x, 17, 6, 8, maroon);
    oval(x, 16, 5, 7, red);
    oval(x, 16, 3, 7, orange);
    rect(x - 1, 11, 2, 10, gold);
    rect(x - 3, 23, 7, 2, ink);
  }
  rect(0, 1, 192, 5, dark);
  rect(0, 2, 192, 1, tan);
  rect(81, 7, 30, 32, dark);
  rect(83, 7, 26, 31, teal);
  rect(85, 9, 22, 27, gold);
  oval(98, 16, 4, 4, red);
  for (let j = 0; j < 10; j++) {
    rect(91 - j / 2, 21 + j, 2 + j, 1, sea);
    rect(102 - j / 2, 24 + j, 1 + j / 2, 1, teal);
  }
  rect(79, 38, 34, 2, ink);
  rect(79, 38, 34, 1, tan);
  rect(43, 62, 106, 46, maroon);
  rect(45, 64, 102, 42, tan);
  rect(46, 65, 100, 40, red);
  rect(50, 68, 92, 34, maroon);
  for (let j = 0; j < 2; j++)
    for (const d of [-1, 1])
      for (const k of [-1, 1])
        line(
          96,
          85 + (j * 4 + 10) * k,
          96 + (j * 6 + 21) * d,
          85,
          j ? tan : orange,
        );
  oval(96, 85, 8, 5, orange);
  oval(96, 85, 6, 4, red);
  oval(96, 85, 3, 2, gold);
  for (const x of [0, 187]) rect(x, 0, 5, 120, ink);
  save("room");
}
{
  const { start, rect, line, oval, dot, save } = sheet(32, 24, 4);
  for (let n = 0; n < 8; n++) {
    const [
      ink,
      dark,
      wood,
      oak,
      tan,
      gold,
      white,
      maroon,
      red,
      orange,
      sea,
      teal,
      aqua,
      mint,
      leaf,
      green,
      lime,
      blue,
      sky,
      pink,
    ] = start(palette);
    const plank = (x, y, w, h) => {
      rect(x, y, w, h, ink);
      rect(x + 1, y + 1, w - 2, h - 2, wood);
      rect(x + 1, y + 1, w - 2, 1, tan);
    };
    oval(16, 21, 12, 2, dark);
    switch (n) {
      case 0:
        for (const x of [5, 24]) plank(x, 13, 4, 9);
        plank(3, 9, 26, 8);
        rect(5, 10, 22, 4, oak);
        oval(15, 11, 4, 2, sea);
        oval(15, 10, 3, 2, aqua);
        rect(14, 7, 2, 2, gold);
        for (const x of [8, 21]) rect(x, 10, 3, 2, white);
        break;
      case 1:
        plank(11, 19, 11, 4);
        rect(15, 4, 3, 16, ink);
        rect(16, 6, 1, 13, gold);
        oval(16, 9, 6, 7, maroon);
        oval(16, 8, 5, 6, orange);
        oval(16, 8, 3, 6, gold);
        rect(15, 5, 2, 7, white);
        for (const y of [2, 14]) plank(11, y, 11, 3);
        break;
      case 2:
        plank(6, 1, 20, 22);
        for (let j = 0; j < 3; j++) {
          const y = 4 + 6 * j;
          rect(8, y, 16, 5, ink);
          for (let i = 0; i < 5; i++) {
            const x = 9 + i * 3;
            rect(
              x,
              y + (i % 2),
              2,
              5 - (i % 2),
              [blue, red, teal, oak, sky][(i + j) % 5],
            );
            rect(x, y + 2, 2, 1, gold);
          }
        }
        break;
      case 3:
        plank(8, 16, 16, 6);
        line(15, 16, 19, 5, ink);
        line(16, 16, 10, 9, wood);
        for (const [x, y] of [
          [10, 9],
          [21, 11],
          [18, 5],
        ]) {
          oval(x, y, 6, 4, leaf);
          oval(x - 1, y - 1, 5, 3, green);
          oval(x - 2, y - 2, 3, 1, lime);
          dot(x, y, pink);
        }
        break;
      case 4:
        for (let i = 0; i < 3; i++) {
          const x = 4 + 8 * i,
            y = i === 1 ? 1 : 3;
          plank(x, y, 9, 23 - y);
          rect(x + 2, y + 2, 5, 15, gold);
          line(x + 2, 16, x + 5, 10 + i, teal);
          dot(x + 3, 8, red);
        }
        break;
      case 5:
        plank(2, 10, 28, 12);
        rect(4, 11, 24, 7, teal);
        rect(5, 11, 22, 4, aqua);
        rect(5, 12, 7, 5, white);
        rect(17, 11, 2, 7, gold);
        for (const x of [2, 27]) plank(x, 6, 3, 17);
        break;
      case 6:
        plank(7, 18, 18, 4);
        oval(16, 14, 7, 5, sea);
        oval(16, 13, 5, 3, teal);
        rect(9, 9, 15, 2, gold);
        rect(14, 13, 4, 2, gold);
        for (let j = 0; j < 8; j++)
          rect(15 + Math.round(Math.sin(j)), j + 1, 2, 1, mint);
        break;
      case 7:
        plank(9, 10, 14, 12);
        oval(16, 12, 9, 3, blue);
        oval(16, 11, 8, 2, aqua);
        for (const x of [11, 15, 21]) {
          line(16, 12, x, 5, leaf);
          oval(x, 5, 3, 2, pink);
          dot(x, 4, white);
        }
        break;
    }
  }
  save("furniture");
}
