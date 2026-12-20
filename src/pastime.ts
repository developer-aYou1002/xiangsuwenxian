import type { State } from "./world.ts";
import { lands, openLand, ten } from "./atlas.ts";
export const pastime = () => ({
  bank: 0,
  outing: 0,
  dueAt: 0,
  fish: ten(),
  caught: ten(),
});
const species = [
  "竹叶鲫",
  "云纹鲤",
  "乌鳞鲶",
  "剑骨鱼",
  "幽灯鳗",
  "赤甲鲈",
  "冰晶鳟",
  "熔金鲷",
  "龙须鲳",
  "星河鲲",
];
const jobs = ["垂钓"];
export const validPastime = (s: State) =>
  openLand(s, s.bank) &&
  s.outing <= jobs.length &&
  !!s.outing === !!s.dueAt &&
  s.dueAt <= s.elapsedTicks + 150 &&
  s.fish.every((n, i) => n <= s.caught[i] && (!s.caught[i] || openLand(s, i)));
const yieldAt = (i: number) => 2 + Math.floor(i / 3);
const price = (i: number) => 40 + 15 * i;
export function leisure(s: State, key: string, i: number) {
  if (!Number.isInteger(i)) return false;
  if (key === "lifeBank" && !s.outing && openLand(s, i)) {
    s.bank = i;
    return true;
  }
  if (key === "lifeBegin" && !s.outing && jobs[i]) {
    s.outing = i + 1;
    s.dueAt = s.elapsedTicks + 150;
    return true;
  }
  const j = s.bank;
  if (key === "lifeTake" && s.outing && s.elapsedTicks >= s.dueAt) {
    const count = yieldAt(j);
    s.fish[j] += count;
    s.caught[j] += count;
    s.outing = s.dueAt = 0;
    return true;
  }
  if (key === "lifeSell" && s.fish[i] > 0) {
    s.gold += price(i) * s.fish[i];
    s.fish[i] = 0;
    return true;
  }
  return false;
}
export const action = (key: string, i: number, label: string, on = true) =>
  `<button data-do="extra" data-key="${key}" data-i="${i}" ${on ? "" : "disabled"}>${label}</button>`;
const pages = [["life", "山野"]];
export function living(s: State, key: string, i: number) {
  const tabs =
    '<h2>山河志</h2><div class="actions">' +
    pages
      .map(
        ([k, n]) =>
          `<button data-do="extra" data-key="${k}" data-section="${k}" ${k === key ? "disabled" : ""}>${n}</button>`,
      )
      .join("") +
    "</div>";
  leisure(s, key, i);
  const j = s.bank,
    wait = Math.max(0, Math.ceil((s.dueAt - s.elapsedTicks) / 10));
  return (
    tabs +
    `<article><b>${lands[j]} · ${species[j]} ×${yieldAt(j)}</b>
<p>每次 15 秒，与战斗同时进行，离线也计时。暂停时停止，完成后手动领取。</p>
<div class="actions">${s.outing ? action("lifeTake", 0, jobs[s.outing - 1] + (wait ? " · " + wait + " 秒" : " · 领取"), !wait) : jobs.map((n, k) => action("lifeBegin", k, n)).join("")}</div></article>
<h3>十地渔场 · 已收集 ${s.caught.filter(Boolean).length}/10</h3><p>平定上一地解锁下一处。可在此选择地点，无需切换战场。铜钱 ${s.gold}</p>
${lands
  .map(
    (
      n,
      k,
    ) => `<article><b>${n} · ${species[k]}</b><p>持有 ${s.fish[k]} · 累计 ${s.caught[k]} · 每尾 ${price(k)} 铜</p>
<div class="actions">${action("lifeBank", k, k === j ? "当前" : openLand(s, k) ? "前往" : "未解锁", !s.outing && j !== k && openLand(s, k))}${action("lifeSell", k, "全部出售", !!s.fish[k])}</div></article>`,
  )
  .join("")}`
  );
}
