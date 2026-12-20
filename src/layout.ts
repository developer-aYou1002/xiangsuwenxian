import { wind } from "./season.ts";
import type { State } from "./world.ts";
import type Phaser from "phaser";
export const layout = () => ({
  tiles: [0, 0, 0, 0, 0],
  packs: [0, 0, 0, 0, 0],
});
export function validLayout(s: State) {
  return (
    s.tiles.filter(Boolean).length <= 2 &&
    [...s.tiles, ...s.packs].every(
      (n) =>
        n === 0 || (s.venture === 6 && (s.fork === 3 || !s.fork) && n <= 2),
    )
  );
}
export const bounty = (s: State) => s.packs.reduce((a, n) => a + n * 5, 0);
export function arrange(s: State, key: string, i: number) {
  if (
    s.fork !== 3 ||
    !Number.isInteger(i) ||
    i < 0 ||
    i >= 5 ||
    !["tile", "pack"].includes(key)
  )
    return false;
  const row = key === "tile" ? s.tiles : s.packs;
  if (key === "tile" && !row[i] && row.filter(Boolean).length === 2)
    return false;
  row[i] = (row[i] + 1) % 3;
  return true;
}
export function board(s: State) {
  return `<details open><summary>布阵 · 胜利额外 +${bounty(s)} 秘钱</summary>
 <p>点按切换每一路的地形与敌人。可铺两处地形，寒池减速，焰阵灼伤。疾狼加速，岩傀承伤减半。选好祝福即开战。</p>
 ${s.tiles.map((n, i) => `<div class="lane"><span>${i + 1} 路</span><button data-do="extra" data-key="tile" data-i="${i}" ${!n && s.tiles.filter(Boolean).length === 2 ? "disabled" : ""}>${["空地", "❄ 寒池", "焰阵"][n]}</button><button data-do="extra" data-key="pack" data-i="${i}">${["杂兵", "疾狼 +5", "岩傀 +10"][s.packs[i]]}</button></div>`).join("")}</details>`;
}
export function marchEnemy(s: State, i: number) {
  const lane = i % 5,
    tile = s.tiles[lane],
    distance = s.march[i];
  const speed =
    (s.venture === 4 ? 10 : 5) +
    wind(s, lane) +
    (i % 3) +
    (s.packs[lane] === 1 ? 4 : 0);
  s.march[i] = Math.max(
    0,
    distance - (tile === 1 && distance <= 210 && distance > 50 ? 2 : speed),
  );
  if (tile === 2 && distance > 160 && s.march[i] <= 160)
    s.swarm[i] = Math.max(0, s.swarm[i] - Math.ceil(s.mobMax * 0.4));
}
export function paintTiles(g: Phaser.GameObjects.Graphics, s: State) {
  s.tiles.forEach((v, i) => {
    if (!v) return;
    const y = 66 + i * 51,
      c = v === 1 ? 0x6feeff : 0xff8734;
    g.fillStyle(c, 0.35).fillEllipse(375, y + 18, v === 1 ? 164 : 90, 32);
    for (let k = 0; k < 7; k++) {
      const x = 334 + k * 13;
      g.fillStyle(c, 0.9).fillTriangle(
        x - 6,
        y + 17,
        x + 5,
        y + 16,
        x,
        y - (v === 1 ? 2 : 10) - Math.sin(s.clockwise + k) * 7,
      );
    }
  });
}
