import { sheet } from "./grid.mjs";
const { start, rect, oval, line, dot, save } = sheet(64, 64, 2);
const palettes = [
  "194342 277463 65aa70 aae27d fbf6d3 f5c65b",
  "653468 a75578 ed9479 ffc69c fff3dc fde574",
  "39263e 742e42 b74643 e6754b ffe596 ff9536",
  "233558 345888 649acc 72e3fd ebfffe 75f9ff",
  "33215b 623781 9061ae 69dcca c5fff6 84ffaf",
  "393143 6c4650 a56b45 e1a951 fff7c4 ff824c",
  "223570 425fad 72aae4 a1edfb f3faff 66f3ff",
  "422139 76233b ca432b fc9327 ffed8c ffc83f",
  "193c68 167386 39bbae 91eee8 e2fcff f4c658",
  "453067 7351a1 aa75c0 f8c863 fff7d4 ffde86",
];
for (let i = 0; i < 10; i++)
  for (let f = 0; f < 4; f++) {
    const [ink, dark, base, mid, light, white, gold] = start(
      "131529 " + palettes[i],
    );
    const attack = f === 3,
      wind = f === 2,
      bob = f === 1 ? 1 : wind ? 3 : 0;
    const x = 29 + (wind ? 3 : attack ? -6 : 0),
      y = 24 + bob + (attack ? 3 : 0);
    function bead(a, b, r, c = mid) {
      oval(a, b, r + 1, r + 1, ink);
      oval(a, b, r, r, dark);
      oval(a - 1, b - 1, r - 1, r - 1, c);
      rect(a - 2, b - 2, 2, 2, white);
    }
    function spike(a, b, u, v, r, c = light) {
      const l = Math.max(Math.abs(u - a), Math.abs(v - b));
      for (let j = 0; j <= l; j++) {
        const q = j / l,
          t = Math.floor(r * (1 - q)),
          h = a + (u - a) * q,
          k = b + (v - b) * q;
        rect(h - t - 1, k, t * 2 + 3, 1, ink);
        rect(h - t, k, t * 2 + 1, 1, base);
        rect(h - t, k, t + 1, 1, c);
      }
    }
    function blade(a, b, dx, dy) {
      for (let k = -3; k <= 3; k++)
        line(
          a + k,
          b,
          a + k + dx,
          b + dy,
          Math.abs(k) === 3 ? ink : k === -2 ? white : k < 0 ? light : mid,
        );
      rect(a - 6, b - 1, 13, 4, ink);
      rect(a - 5, b, 11, 2, gold);
      rect(a - 1, b + 2, 3, 8, dark);
    }
    const sides = [-1, 1];
    // 蓬尾、羽翼、背剑、火山晶簇与帝冠光轮
    if ([1, 6, 9].includes(i)) {
      for (const d of sides)
        for (let j = 0; j < 6; j++) {
          const ax = 34 + d * (22 + Math.floor(j / 2)),
            ay = 12 + j * 7 + (wind ? 9 : attack ? -9 : bob);
          if (i === 1) {
            if (j % 2) continue;
            for (let k = 0; k <= 26; k++) {
              const a = x + d * (10 + k * 0.73),
                b =
                  48 + ((ay - 44) * k) / 26 - Math.sin((Math.PI * k) / 26) * 6,
                r = 1 + Math.floor(Math.sin((Math.PI * k) / 26) * 5);
              rect(a, b - r - 1, 1, 2 * r + 3, ink);
              rect(a, b - r, 1, 2 * r + 1, k > 19 ? white : base);
              rect(a, b - r, 1, r, k > 17 ? white : light);
            }
          } else {
            for (let k = 0; k < 5; k++)
              line(
                x + d * 7,
                y + 13 + j,
                ax - d * k,
                ay + k,
                k === 0 ? ink : k === 1 ? white : k === 2 ? light : base,
              );
          }
        }
    }
    if (i === 3)
      for (let j = 0; j < 5; j++)
        blade(10 + j * 11, 31 + bob - Math.abs(j - 2) * 3, (j - 2) * 3, -21);
    if (i === 7)
      for (let j = 0; j < 5; j++)
        spike(16 + 9 * j, 39, 14 + 10 * j, 7 + (j % 2) * 7 + bob, 7);
    if (i === 9)
      for (let j = 0; j < 160; j++) {
        const a = (j * Math.PI) / 80;
        for (const r of [23, 26])
          dot(x + Math.cos(a) * r, 28 + Math.sin(a) * r, gold);
        if (j % 10 === 0)
          rect(x + Math.cos(a) * 25 - 1, 27 + Math.sin(a) * 25, 3, 3, white);
      }
    if (i === 8) {
      for (let j = 0; j <= 54; j += 3) {
        const ax = 22 + Math.sin(j / 15) * 31,
          ay = 51 - j * 0.42 + Math.sin(j / 7) * 5 + bob;
        oval(ax, ay, 7, 7, ink);
        oval(ax, ay, 6, 6, mid);
        oval(ax, ay + 3, 5, 3, light);
        if (j % 6 === 0) spike(ax, ay - 4, ax + 5, ay - 11, 3, gold);
      }
    }
    if (i === 4)
      for (let j = 0; j < 7; j++)
        spike(
          x - 14 + 5 * j,
          40,
          x - 19 + 6 * j + 3 * bob,
          57 + (j % 2) * 5,
          5,
          mid,
        );
    if (![4, 8].includes(i))
      for (const d of sides) {
        const a = x + d * 9;
        oval(a, 53, 7, 6, ink);
        rect(a - 7, 51, 14, 6, dark);
        rect(a - 7, 51, 12, 2, mid);
        rect(a - 8, 57, 15, 3, ink);
      }
    if (i !== 8) {
      oval(x, 40 + bob, 16, 15, ink);
      oval(x, 40 + bob, 14, 13, base);
      oval(x - 3, 38 + bob, 11, 12, mid);
      for (let j = 0; j < 3; j++) {
        rect(x - 10, y + 12 + j * 5, 21, 4, dark);
        rect(x - 10, y + 12 + j * 5, 18, 2, j === 2 ? gold : light);
      }
      bead(x - 2, y + 14, 4, gold);
    }
    for (const d of sides) {
      const a = x + d * 16,
        b = y + 11;
      if (![6, 8].includes(i)) {
        const ax = a + (attack ? -5 : wind ? 4 : 0),
          ay = b + (attack ? -3 : wind ? -8 : 7);
        bead(a, b, 7);
        bead(ax, ay, i === 7 ? 10 : 6, i === 0 ? dark : base);
        for (let k = 0; k < 3; k++) rect(ax - 5 + 3 * k, ay, 2, 4, light);
        if (i === 5 || i === 2 || i === 9)
          spike(a, b - 2, a + 6 * d, b - 11, 5, gold);
      }
    }
    if ([2, 3, 5, 9].includes(i)) {
      const a = attack ? 8 : wind ? 17 : 9,
        b = attack ? 44 : wind ? 24 : 40;
      if (i === 5 || i === 9) {
        rect(a - 1, b - 21, 3, 42, ink);
        rect(a - 1, b - 21, 1, 42, gold);
        spike(a, b - 17, a - 2, b - 32, 5);
      } else blade(a, b, wind ? -8 : attack ? -5 : 2, -23);
    }
    if (i === 0) {
      rect(7, 10 + bob, 5, 49, dark);
      rect(8, 10 + bob, 2, 49, light);
      for (let j = 0; j < 4; j++) rect(6, 12 + 12 * j + bob, 7, 2, base);
      for (let j = 0; j < 6; j++)
        line(9, 12 + bob, 1 + 3 * j, 3 + (j % 3), light);
    }
    for (const d of sides) {
      if (i === 0) bead(x + d * 12, y - 11, 6, dark);
      if ([1, 2, 6, 7, 8, 5].includes(i))
        spike(
          x + d * 10,
          y - 6,
          x + d * (i === 5 ? 21 : 16),
          y - 22,
          6,
          [1, 6].includes(i) ? white : gold,
        );
      if ([4, 8].includes(i))
        for (let j = 0; j < 3; j++)
          spike(x + d * 10, y + 4 * j, x + d * (17 + j * 2), y - 13 + j * 6, 4);
    }
    const mask = [3, 4, 5, 9].includes(i);
    oval(x, y, 16, 14, ink);
    oval(x, y - 1, 15, 12, mask ? base : mid);
    oval(x - 3, y - 1, 12, 11, mask ? mid : white);
    if (mask) {
      rect(x - 13, y - 4, 25, 11, ink);
      rect(x - 13, y + 6, 25, 3, dark);
      for (let j = 0; j < 4; j++) rect(x - 7 + 4 * j, y + 6, 2, 5, mid);
    }
    if ([2, 5, 9].includes(i)) {
      rect(x - 16, y - 12, 32, 6, ink);
      rect(x - 15, y - 11, 30, 3, gold);
      for (let j = 0; j < 5; j++)
        rect(
          x - 11 + j * 5,
          y - 17 - Math.abs(2 - j),
          3,
          7,
          j === 2 ? white : gold,
        );
    }
    if (i === 3 || i === 4) bead(x - 1, y - 9, 4, light);
    for (const d of sides) {
      const a = x - 2 + d * 6;
      if (!mask) oval(a, y, 5, 5, dark);
      rect(a - 3, y - 2, 6, 3, attack ? white : gold);
      rect(a - 1, y - 2, 2, 4, ink);
      for (let j = 0; j < 3; j++)
        line(a - d * 4, y - 1 - j, a + d * 5, y - 5 - j, mask ? gold : ink);
    }
    if (!mask) {
      oval(x - 3, y + 6, 6, 4, light);
      rect(x - 6, y + 4, 6, 3, ink);
      if (i === 6) spike(x - 3, y + 3, x - 3, y + 10, 3, gold);
      else for (const d of sides) rect(x - 3 + d * 4, y + 7, 2, 3, white);
    }
    if (attack)
      for (let j = 0; j < 3; j++)
        line(2, y - 5 + 6 * j, 16, y - 10 + 6 * j, white);
  }
save("guardians");
