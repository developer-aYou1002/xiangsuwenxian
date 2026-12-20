import { halls } from "./court.ts";
import { titles } from "./mandate.ts";
import { divinePage } from "./divine.ts";
import { courtPage } from "./court.ts";
import { unionPage } from "./union.ts";
import { manorPage } from "./manor.ts";
import { mandatePage } from "./mandate.ts";
import { lawsPage } from "./laws.ts";
import { control, tab } from "./crossUI.ts";
export { door } from "./crossUI.ts";
import { enterGate, travel, type State } from "./world.ts";
import { edicts, gates, accessible, titleOf, skiesAbove } from "./beyond.ts";
export function gatePanel(s: State, key: string, i: number) {
  if (key.startsWith("crossLaw")) return lawsPage(s, key, i);
  if (key.startsWith("crossOffice")) return mandatePage(s, key, i);
  if (key.startsWith("crossHome")) return manorPage(s, key, i);
  if (key.startsWith("crossUnion")) return unionPage(s, key, i);
  if (key.startsWith("crossCourt")) return courtPage(s, key, i);
  if (key.startsWith("crossDivine")) return divinePage(s, key, i);
  if (key === "crossGo" && enterGate(s, i)) return "";
  if (key === "crossExit" && s.portal) travel(s, s.stage);
  if (key === "crossRepeat") s.repeatGate = !s.repeatGate;
  return `<h2>跨界探索</h2><p>${s.level !== 8 ? "飞升后开放" : s.portal ? "当前 · " + (s.palace ? halls[s.palace - 1] : titleOf(s.portal)) : titles[s.office] + " · " + s.passages.filter(Boolean).length + "/12"}　界源 ${s.essence}</p>
<div class="actions crossTabs">${tab("Law", "法则")}${tab("Office", "仙位")}${tab("Home", "仙府")}${tab("Union", "仙盟")}${tab("Court", "仙宫")}${tab("Divine", "神器")}</div>
<div class="actions">${control("Repeat", 0, s.repeatGate ? "连续重刷 · 开" : "连续重刷 · 关")}${s.portal ? control("Exit", 0, "撤回人间") : ""}</div>
<p>${s.region ? "先从十地返回主线。" : s.mode && !s.portal ? "请先结束当前副本。" : ""}按顺序通关。默认胜后回原关，连续重刷只在获胜后继续。每场消耗 10 装备耐久。</p>
${skiesAbove
  .map(
    (v, k) =>
      "<h3>" +
      v +
      "</h3><p>" +
      edicts[k] +
      "。封招可阻止。</p>" +
      gates
        .slice(3 * k, 3 * k + 3)
        .map(([name, boss], n) => {
          const j = k * 3 + n;
          return `<article class="crossSite"><div><b>${name} · ${boss}</b><p>胜 ${s.passages[j]} 次 · 界源 +${4 + j * 2}${s.passages[j] ? "" : "（首通另加 12）"}</p></div>${control("Go", j, accessible(s, j) ? "入界" : "未解锁", accessible(s, j) && !s.region && !s.mode && !s.venture && !s.trial)}</article>`;
        })
        .join(""),
  )
  .join("")}`;
}
