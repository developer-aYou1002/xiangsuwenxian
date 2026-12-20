import type { State } from "./world.ts";
import { control, header } from "./crossUI.ts";
import { skiesAbove } from "./beyond.ts";
export const laws = () => ({ insightRanks: [0, 0, 0, 0], lawFocus: 0 });
export const validLaws = (s: State) =>
  s.lawFocus <= 4 &&
  (!s.lawFocus || s.insightRanks[s.lawFocus - 1] > 0) &&
  s.insightRanks.every((v, i) => !v || (v <= 5 && !!s.passages[i * 3]));
export const law = (s: State, i: number) =>
  s.lawFocus === i + 1 ? s.insightRanks[i] : 0;
const forms = [
  "焚天 · 攻击 +6",
  "不灭 · 防御 +5",
  "洞明 · 暴击 +4%",
  "破虚 · 对首领主击增伤 8%",
];
export function study(s: State, i: number) {
  const n = s.insightRanks[i] + 1;
  if (
    s.level !== 8 ||
    !Number.isInteger(i) ||
    !forms[i] ||
    !s.passages[i * 3] ||
    n > 5 ||
    s.essence < 4 * n
  )
    return false;
  s.essence -= 4 * n;
  s.insightRanks[i] = n;
  if (!s.lawFocus) s.lawFocus = i + 1;
  return true;
}
export function lawsPage(s: State, key: string, i: number) {
  if (key === "crossLawLearn") study(s, i);
  if (key === "crossLawUse" && Number.isInteger(i) && s.insightRanks[i])
    s.lawFocus = i + 1;
  return (
    header("法则领悟", s.essence) +
    "<p>各界首关解锁。每级获得所示加成，最多五级。同一时间主修一种，切换保留等级。</p>" +
    forms
      .map((name, j) => {
        const n = s.insightRanks[j],
          cost = (n + 1) * 4,
          active = s.lawFocus === j + 1;
        return `<article><b>${name}</b><p>${skiesAbove[j]} · ${n}/5</p><div class="actions">${control("LawLearn", j, !s.passages[j * 3] ? "未解锁" : n === 5 ? "已圆满" : "领悟 · " + cost, s.level === 8 && !!s.passages[j * 3] && n < 5 && s.essence >= cost)}${control("LawUse", j, active ? "主修中" : "切换", !!n && !active)}</div></article>`;
      })
      .join("")
  );
}
