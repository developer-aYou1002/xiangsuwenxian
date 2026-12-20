import type { State } from "./world.ts";
import { command, sprite, secondsLeft } from "./yardUI.ts";
export const herbBeds = () => ({
  sprouts: [0, 0, 0],
  bloomAt: [0, 0, 0],
  watered: [0, 0, 0],
});
const plants = [
  ["甘露草", 20, 30, "herbs", 6, "药草"],
  ["回春花", 50, 60, "medicine", 3, "回春丹"],
  ["星砂兰", 80, 90, "dust", 5, "灵砂"],
] as const;
export const validBeds = (s: State) =>
  s.sprouts.every((id, i) =>
    id
      ? i < s.houseTier &&
        id <= plants.length &&
        s.watered[i] <= 1 &&
        s.bloomAt[i] > 0 &&
        s.bloomAt[i] <= s.elapsedTicks + plants[id - 1][2] * 10
      : !s.bloomAt[i] && !s.watered[i],
  );
export function cultivate(s: State, key: string, n: number) {
  if (!Number.isInteger(n) || n < 0) return false;
  if (key === "yardBedSow") {
    const i = Math.floor(n / 3),
      j = n % 3;
    const [, price, seconds] = plants[j];
    if (i >= s.houseTier || s.sprouts[i] || s.gold < price) return false;
    s.gold -= price;
    s.sprouts[i] = j + 1;
    s.bloomAt[i] = s.elapsedTicks + seconds * 10;
    return true;
  }
  if (!s.sprouts[n]) return false;
  const [, , seconds, res, amount] = plants[s.sprouts[n] - 1];
  if (
    key === "yardBedWater" &&
    !s.watered[n] &&
    s.bloomAt[n] > s.elapsedTicks
  ) {
    s.bloomAt[n] = Math.max(
      1,
      s.elapsedTicks,
      s.bloomAt[n] - (seconds * 10) / 3,
    );
    s.watered[n] = 1;
    return true;
  }
  if (key !== "yardBedPick" || s.bloomAt[n] > s.elapsedTicks) return false;
  s[res] += amount + s.watered[n];
  s.sprouts[n] = s.watered[n] = s.bloomAt[n] = 0;
  return true;
}
export function bedsArt(s: State) {
  return s.sprouts
    .map((id, i) =>
      id
        ? [0, 1, 2, 3]
            .map((k) =>
              sprite(
                9 + id + (s.bloomAt[i] <= s.elapsedTicks ? 3 : 0),
                "sprout",
                61 + k * 4,
                51 + i * 8.33,
              ),
            )
            .join("")
        : "",
    )
    .join("");
}
export function bedsPage(s: State) {
  return `<h3>百草畦 · 开垦 ${s.houseTier}/3</h3><p>每阶多一块田。每轮可浇水一次，缩短总生长期的三分之一，收成 +1。到成熟后等待采收，离线有效。</p>
 ${plants.map(([name, price, seconds, , amount, label]) => `<small>${name}　${price} 铜 · ${seconds} 秒 · ${label} ×${amount}</small>`).join("<br>")}
 ${s.sprouts
   .slice(0, s.houseTier)
   .map((id, i) => {
     const wait = secondsLeft(s.bloomAt[i], s.elapsedTicks);
     const crop = plants[id - 1];
     return `<article><b>第 ${i + 1} 畦 · ${id ? crop[0] + " · " + (wait ? wait + " 秒" : "已成熟") + " · " + crop[5] + " ×" + (crop[4] + s.watered[i]) : "待播种"}</b>
 <div class="actions">${!id ? plants.map(([name, price], j) => command("yardBedSow", 3 * i + j, name + " · " + price + "铜", s.gold >= price)).join("") : wait ? command("yardBedWater", i, s.watered[i] ? "已浇水" : "浇水", !s.watered[i]) : command("yardBedPick", i, "采收")}</div></article>`;
   })
   .join("")}`;
}
