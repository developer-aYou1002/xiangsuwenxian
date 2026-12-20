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
  return `<h2>跨界探索</h2><p>${s.level !== 8 ? "飞升后开放" : s.portal ? "当前 · " + titleOf(s.portal) : "飞升 · 可入界"}　界源 ${s.essence}</p>
<div class="actions">${tab("Law", "法则")}${tab("Divine", "神器")}${tab("Court", "仙宫")}${tab("Union", "仙盟")}${tab("Home", "仙府")}${tab("Office", "仙位")}</div>
<div class="actions">${control("Repeat", 0, s.repeatGate ? "连续重刷 · 开" : "连续重刷 · 关")}${s.portal ? control("Exit", 0, "撤回人间") : ""}</div>
<p>三波守卫后挑战界主。首通额外 12 界源。胜利默认回原关，重刷仅在胜利时继续。每次结算按秘境扣耐久。</p>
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
          return `<article><b>${name} · ${boss}</b><p>胜 ${s.passages[j]} 次 · 界源 +${4 + j * 2}</p>${control("Go", j, accessible(s, j) ? "入界" : "未解锁", accessible(s, j) && !s.region && !s.mode && !s.venture && !s.trial)}</article>`;
        })
        .join(""),
  )
  .join("")}`;
}
