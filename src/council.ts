import { guildButton as button } from "./guild.ts";
import { campaignView, front } from "./campaign.ts";
import { embassy } from "./envoys.ts";
import type { State } from "./world.ts";
import { rivals, territory } from "./fiefs.ts";
export const houseName = (s: State, id: number) =>
  id ? rivals[id - 1] : s.house + "（本宗）";
export function standings(s: State) {
  const home =
    s.hall * 24 +
    s.followers * 6 +
    s.drillLevel.reduce((a, b) => a + b * 2, 0) +
    s.rampart * 8 +
    Math.min(50, s.renown) +
    Math.min(20, s.defenses * 2);
  const years = Math.min(40, Math.floor(s.elapsedTicks / 1800));
  return [home, 48 + years, 86 + years, 133 + years, 190 + years]
    .map((power, id) => ({
      id,
      power:
        power +
        s.lords.reduce(
          (v, lord, i) => v + (lord === id ? 12 + s.walls[i] * 4 : 0),
          0,
        ),
    }))
    .sort((a, b) => b.power - a.power || a.id - b.id);
}
export function council(s: State, page = 3) {
  if (s.marchOn) return campaignView(s);
  const list = standings(s);
  const tabs =
    '<div class="actions crossTabs">' +
    ["沙盘", "势力榜", "使节堂"]
      .map((label, k) => button("facility", k + 3, label, page !== k + 3))
      .join("") +
    "</div>";
  if (page === 3) return tabs + campaignView(s) + territory(s, front);
  if (page === 5) return tabs + embassy(s);
  return (
    tabs +
    `<h3>九州势力榜 · 第 ${list.findIndex((v) => !v.id) + 1} 名</h3>
 <p>每城 12，城防每级 4。本地江湖 · 大殿每级 24，弟子每人 6、兵阶每级 2，阵阶每级 8，声望最多 50，守山每胜 2（上限 20）。其他宗门每修行 180 秒增长 1，最多 40。</p>
 ${list.map(({ id, power }, i) => `<div class="choice"><span>${i + 1}　${houseName(s, id)}</span><b>势力 ${power}</b></div>`).join("")}`
  );
}
