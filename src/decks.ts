import { stats, type State } from "./world.ts";
import { restore, backup } from "./save.ts";
import { pathsInfo } from "./paths.ts";
import { allyStats, fallen } from "./followers.ts";
const slots = [
  "dayBuild",
  "chiefBuild",
  "towerBuild",
  "lootBuild",
  "riteBuild",
] as const;
const labels = ["日常挂机", "首领攻坚", "无尽塔", "刷宝", "渡劫"];
export const decks = () => ({
  dayBuild: "",
  chiefBuild: "",
  towerBuild: "",
  lootBuild: "",
  riteBuild: "",
});
const keys = [
  "path",
  "team",
  "worn",
  "outfit",
  "racks",
  "school",
  "usingArt",
  "spirit",
  "array",
  "front",
  "spacing",
  "directives",
  "safety",
  "destiny",
  "formula",
  "element",
  "strategy",
  "drinkAt",
  "rules",
  "order",
  "autoCast",
  "customCast",
  "conditions",
  "actions",
  "thresholds",
  "enabled",
  "protector",
  "honor",
] as const;
type Setup = Pick<State, (typeof keys)[number]> & { allocation: number[] };
const allocation = (s: State, id: number) =>
  id ? s.nodes.slice((id - 1) * 3, id * 3) : [];
function read(s: State, index: number): Setup | undefined {
  const text = s[slots[index]];
  if (!text) return;
  if (text.length > 5000) throw Error("预设超长");
  const data = JSON.parse(text);
  if (!("spacing" in data || "directives" in data || "safety" in data))
    Object.assign(data, { spacing: 0, directives: [0, 0, 0, 0, 0], safety: 5 });
  if (
    data.spacing > 2 ||
    ![3, 5, 7].includes(data.safety) ||
    data.directives.some((n: number) => n > 1)
  )
    throw Error("战术预设异常");
  const numeric = (n: number) => Number.isSafeInteger(n) && n >= 0 && n <= 1e14;
  if (
    !Array.isArray(data.allocation) ||
    !data.allocation.every(numeric) ||
    data.allocation.length !== (data.path ? 3 : 0) ||
    Object.keys(data).length !== keys.length + 1
  )
    throw Error("天赋预设异常");
  for (const k of keys) {
    const v = data[k],
      sample = s[k];
    if (
      Array.isArray(sample)
        ? !Array.isArray(v) || !v.every(numeric) || v.length > 130
        : typeof sample === "boolean"
          ? typeof v !== "boolean"
          : !numeric(v)
    )
      throw Error("阵容预设异常");
  }
  if (
    data.team.length < 2 ||
    data.team.length > 4 ||
    data.allocation.some((v: number) => v > 3) ||
    data.allocation.reduce((a: number, b: number) => a + b, 0) > 5
  )
    throw Error("预设越界");
  for (const k of keys) {
    if (!Array.isArray(data[k]) || k === "team") continue;
    const sizes: Record<string, number> = {
      front: 5,
      destiny: 5,
      order: 16,
      rules: 16,
      racks: 40,
    };
    if (
      data[k].length !== (s[k] as number[]).length &&
      data[k].length !== sizes[k]
    )
      throw Error("预设长度异常");
  }
  if (!pathsInfo[data.path]) throw Error("预设流派异常");
  return data;
}
export const validDecks = (s: State) =>
  slots.every((_, i) => {
    read(s, i);
    return true;
  });
export function reserved(s: State, id: number) {
  return (
    s.presets.includes(id) ||
    slots.some((_, i) => {
      const d = read(s, i);
      return d && (d.outfit.includes(id) || d.racks.includes(id));
    })
  );
}
const fee = (s: State, d: Setup) =>
  allocation(s, d.path).some((n, i) => n > d.allocation[i]) ? 100 : 0;
export function deploy(s: State, i: number) {
  if (!Number.isInteger(i) || !slots[i] || s.trial || s.venture || s.mode)
    return false;
  const d = read(s, i);
  if (!d || s.gold < fee(s, d) || d.team.some((id) => id && s.jobs[id - 1]))
    return false;
  const next = structuredClone(s);
  next.gold -= fee(s, d);
  for (const k of keys) Object.assign(next, { [k]: d[k] });
  if (d.path) next.nodes.splice((d.path - 1) * 3, 3, ...d.allocation);
  // 早期四人名册扩大到十二人后，新增道友沿用现有策略。
  for (const k of ["rules", "order", "racks", "destiny", "front"] as const) {
    if (next[k].length < s[k].length)
      next[k].push(
        ...s[k].slice(next[k].length).map((n) => (k === "front" ? 0 : n)),
      );
  }
  next.charges = next.rebound = next.coat = next.queued = 0;
  try {
    next.hp = Math.min(next.hp, stats(next).hp);
    next.wounds.forEach((v, j) => {
      if (v && v !== fallen)
        next.wounds[j] = Math.min(v, allyStats(next, j).hp - 1);
    });
    restore(backup(next));
  } catch {
    return false;
  }
  Object.assign(s, next);
  return true;
}
export function saveDeck(s: State, i: number) {
  if (!Number.isInteger(i) || !slots[i]) return false;
  s[slots[i]] = JSON.stringify({
    ...Object.fromEntries(keys.map((k) => [k, s[k]])),
    allocation: allocation(s, s.path),
  });
  return true;
}
export function deckPage(s: State, key: string, i: number) {
  let note = "";
  if (slots[i]) {
    if (key === "studyRecord") saveDeck(s, i);
    if (key === "studyClear") s[slots[i]] = "";
    if (key === "studyApply")
      note = deploy(s, i)
        ? "阵容已切换"
        : "未切换，请检查派遣、装备、解锁条件、铜钱或副本状态。";
  }
  return (
    `<p>保存流派天赋、队伍站位、阵法、装备、功法、灵印、灵兽、法宝、护法和自动策略。引用装备受保护。副本外可用，重分已有天赋消耗 100 铜，不恢复生命和冷却。</p><b>${note}</b>` +
    labels
      .map((name, j) => {
        const d = read(s, j);
        const btn = (k: string, n: string) =>
          `<button data-do="extra" data-key="study${k}" data-i="${j}">${n}</button>`;
        return `<article><b>${name} · ${d ? pathsInfo[d.path][0] + " · " + (d.team.filter(Boolean).length + 1) + "人" : "空"}</b><div class="actions">${btn("Record", d ? "覆盖" : "保存")}${d ? btn("Apply", "切换 · " + fee(s, d) + "铜") + btn("Clear", "清空") : ""}</div></article>`;
      })
      .join("")
  );
}
