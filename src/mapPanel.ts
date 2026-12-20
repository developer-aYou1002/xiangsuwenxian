import { door } from "./gatePanel.ts";
import { lords } from "./landlords.ts";
import { due, talk, dialogue } from "./errands.ts";
import { decide, pending, mystery } from "./secrets.ts";
import { engrave, tributePanel } from "./tribute.ts";
import { lands, openLand } from "./atlas.ts";
import { explore, travel, type State } from "./world.ts";
let selected = 0;
export function mapPanel(s: State, key: string, i: number) {
  if ((key === "deliver" || key === "localAccept") && i === selected)
    talk(s, i, key === "deliver");
  if (key === "atlas" && !Number.isNaN(i))
    selected = s.region
      ? s.region - 1
      : s.conquests.filter(Boolean).length % 10;
  if (key === "secret" && Math.floor(i / 2) === selected)
    decide(s, selected, 1 + (i % 2));
  if (key === "engrave" && i === selected) engrave(s, i);
  if (key === "pin" && lands[i]) selected = i;
  if (key === "sail" && explore(s, selected)) return "";
  if (key === "homeward" && s.region && travel(s, s.stage)) return "";
  const j = selected,
    can = openLand(s, j),
    count = s.conquests.filter(Boolean).length;
  return `<h2>十地山河图</h2><div class="actions"><button data-do="extra" data-key="lifeRoam${s.landing}" data-section="lifeRoam${s.landing}">御剑游历 · 动态大世界</button>${door}</div><p>平定 ${count}/10 · 委托 ${s.quests.filter((q) => q === 2).length}/10 · ${s.region ? "正在" + lands[s.region - 1] : "主线第 " + (s.stage + 1) + " 关"}</p>
 <section class="atlas"><svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M25 10H75V30H25V50H75V70H25V90H75" stroke="#ffe1a2" stroke-width=".9" stroke-dasharray="2 1" fill="none"/></svg>
 ${lands.map((name, k) => `<button data-do="extra" data-key="pin" data-i="${k}" class="${j === k ? "chosen" : ""} ${openLand(s, k) ? "" : "locked"}" style="grid-row:${1 + Math.floor(k / 2)};grid-column:${[1, 2, 2, 1][k % 4]}">${due(s, k) ? "赏" : pending(s, k) ? "！" : s.region === k + 1 ? "◆" : s.conquests[k] ? "✓" : k + 1} ${name}</button>`).join("")}</section>
 <article><b>${lands[j]}</b> · 讨伐 ${s.conquests[j]} 次
 <p>首领 · ${lords[j][0]} ｜ ${lords[j][1]}<br>${lords[j][2]}首轮起每四轮一次，封招可打断。</p>
 <div class="actions"><button data-do="extra" data-key="sail" ${can && !s.mode && !s.trial && s.region !== j + 1 ? "" : "disabled"}>${s.mode || s.trial ? "挑战结束后前往" : !can ? "先平定" + lands[j - 1] : s.region === j + 1 ? "探索中" : "前往" + lands[j]}</button>${s.region ? '<button data-do="extra" data-key="homeward" ' + (s.trial ? "disabled" : "") + ">返回主线</button>" : ""}</div></article>
 ${dialogue(s, j)}${tributePanel(s, j)}${mystery(s, j)}
 <p>赏表示可交付，！表示奇遇。每地三波小怪、一位首领。击败首领解锁下一地。关闭自动推进可驻留。切换地点从首波开始，主线进度保留。</p>`;
}
