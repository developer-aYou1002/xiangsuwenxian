import type { State } from "./world.ts";
import { control, header } from "./crossUI.ts";
import { skiesAbove } from "./beyond.ts";
export const mandate = () => ({ office: 0 });
export const titles = ["散仙", "灵君", "真仙", "神尊", "太初道祖"];
export const validMandate = (s: State) =>
  !s.office ||
  (s.office <= 4 &&
    !!s.passages[s.office * 3 - 1] &&
    s.insightRanks.slice(0, s.office).every(Boolean));
const eligible = (s: State) =>
  s.level === 8 &&
  s.office < 4 &&
  !!s.passages[3 * s.office + 2] &&
  !!s.insightRanks[s.office] &&
  s.essence >= 10 * (s.office + 1);
export function confer(s: State) {
  if (!eligible(s)) return false;
  s.office++;
  s.essence -= 10 * s.office;
  if (s.hp) s.hp += 50;
  return true;
}
export function mandatePage(s: State, key: string, _i: number) {
  if (key === "crossOfficeUp") confer(s);
  return (
    header("仙位 · " + titles[s.office], s.essence) +
    "<p>每阶永久增加 6 攻击、3 防御和 50 气血。轮回保留仙位，再次飞升后可晋阶。</p>" +
    skiesAbove
      .map(
        (name, j) => `<article><b>${titles[j + 1]} · ${name}</b>
<p>${s.passages[3 * j + 2] ? "已通关" : "待通关"} · ${s.insightRanks[j] ? "已悟法" : "需领悟本界法则"}</p>
${j === s.office ? control("OfficeUp", 0, "受封 · " + 10 * (j + 1) + " 界源", eligible(s)) : j < s.office ? "已受封" : "需先取得" + titles[j]}</article>`,
      )
      .join("")
  );
}
