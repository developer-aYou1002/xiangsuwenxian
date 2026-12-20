import type { State } from "./world.ts";
import { affinity } from "./relicBook.ts";
import { pathsInfo, suit } from "./paths.ts";
import { grades, bonuses, parts, type Gear } from "./loot.ts";
export const pickup = () => ({
  keepPath: 0,
  seekStat: 0,
  seekValue: 1,
  seekSlot: 0,
  restrictDrops: false,
  viewMatches: false,
});
export const validPickup = (s: State) =>
  s.keepPath <= 8 &&
  s.seekStat <= 6 &&
  s.seekValue >= 1 &&
  s.seekValue <= 9 &&
  s.seekSlot <= parts.length &&
  (!s.restrictDrops || !!(s.seekStat || s.seekSlot));
export const matches = (s: State, g: Gear) =>
  (!s.seekSlot || s.seekSlot === g.slot + 1) &&
  (!s.seekStat ||
    g.mods.some(
      (m) => Math.floor(m / 10) === s.seekStat - 1 && m % 10 >= s.seekValue,
    ));
export function pickupDecision(s: State, g: Gear) {
  const hit = matches(s, g);
  const favorite =
    s.keepPath &&
    (affinity(g.family) === suit(s.keepPath) || g.mark === s.keepPath + 1);
  if (
    g.locked ||
    favorite ||
    ((s.seekSlot || s.seekStat) && hit && s.restrictDrops)
  )
    return "lock";
  return g.grade < s.salvage || (s.restrictDrops && !hit) ? "salvage" : "keep";
}
function settings(s: State, key: string) {
  switch (key) {
    case "pickPath":
      s.keepPath = (s.keepPath + 1) % 9;
      break;
    case "pickStat":
      s.seekStat = (s.seekStat + 1) % 7;
      break;
    case "pickValue":
      s.seekValue = (s.seekValue % 9) + 1;
      break;
    case "pickSlot":
      s.seekSlot = (s.seekSlot + 1) % (parts.length + 1);
      break;
    case "pickGrade":
      s.salvage = (s.salvage + 1) % 7;
      break;
    case "pickView":
      s.viewMatches = !s.viewMatches;
      break;
    case "pickApply":
      if (s.seekSlot || s.seekStat) s.restrictDrops = !s.restrictDrops;
      break;
    case "pickReset":
      Object.assign(s, pickup(), { salvage: 0 });
      break;
  }
  if (["pickStat", "pickValue", "pickSlot"].includes(key))
    s.restrictDrops = false;
}
const control = (k: string, n: string, ok = true) =>
  `<button data-do="extra" data-key="pick${k}" ${ok ? "" : "disabled"}>${n}</button>`;
export const condition = (s: State) =>
  (parts[s.seekSlot - 1] || "全部位") +
  " · " +
  (s.seekStat ? bonuses[s.seekStat - 1] + " ≥ " + s.seekValue : "全部词条");
export function pickupPage(s: State, key: string) {
  settings(s, key);
  return `<h2>拾取规则</h2><p>仅影响新掉落，不清理已有装备。已锁、追踪、暗金、指定流派优先保留。满包无替换项仍会化砂。</p>
<article><b>按品质与流派</b><div class="actions">${control("Grade", s.salvage ? "自动分解 ≤ " + grades[s.salvage - 1] : "品质分解 · 关")}${control("Path", s.keepPath ? "保留 · " + pathsInfo[s.keepPath][0] : "流派保留 · 关")}</div><p>指定流派契合的套系入囊自动锁定。</p></article>
<article><b>筛选 · 命中 ${s.bag.filter((g) => matches(s, g)).length} 件</b><p>条件取交集，词条只查随机副属性。修改条件会关闭严格拾取。</p><div class="actions">${control("Slot", parts[s.seekSlot - 1] || "全部位")}${control("Stat", bonuses[s.seekStat - 1] || "全部词条")}${control("Value", "至少 " + s.seekValue, !!s.seekStat)}</div>
<div class="actions">${control("View", s.viewMatches ? "取消行囊筛选" : "行囊只看命中")}</div>
<p>严格拾取会锁定命中项，未命中且未受保护的掉落直接化砂，包括高品质。</p>
<div class="actions">${control("Apply", s.restrictDrops ? "关闭严格拾取" : "开启严格拾取", !!(s.seekStat || s.seekSlot))}</div></article>
<div class="actions"><button data-do="extra" data-key="stash" data-section="stash">返回行囊</button>${control("Reset", "重置拾取规则")}</div>`;
}
