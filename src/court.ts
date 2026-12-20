import { enterGate, type State } from "./world.ts";
import { control, header } from "./crossUI.ts";
import { titles } from "./mandate.ts";
export const court = () => ({
  palace: 0,
  lastPalace: 0,
  thrones: [0, 0, 0, 0],
  heartstones: 0,
});
export const halls = ["灵霄宫", "太清宫", "紫微宫", "太初宫"];
export const validCourt = (s: State) =>
  s.lastPalace <= 4 &&
  s.palace <= 4 &&
  (!s.palace ||
    (s.wave === 3 && s.portal === s.palace * 3 && s.office >= s.palace)) &&
  s.thrones.every((v, i) => !v || i < s.office);
export function palacePrize(s: State) {
  const i = s.palace - 1,
    n = 1 + i + (s.thrones[i] ? 0 : 2);
  s.thrones[i]++;
  s.heartstones += n;
  return halls[i] + " · 神髓 +" + n;
}
export function courtPage(s: State, key: string, i: number) {
  if (
    key === "crossCourtFight" &&
    Number.isInteger(i) &&
    halls[i] &&
    enterGate(s, i * 3 + 2, true)
  )
    return "";
  return (
    header("仙宫试炼", s.essence) +
    `<p>神髓 ${s.heartstones} · 直面各界终关宫主。气血提高 50%，每两轮反击额外增强 25%。首胜多得 2 神髓，用于铸造神器。每次挑战结束回到主线。</p>` +
    halls
      .map(
        (v, j) =>
          `<article><b>${v} · 胜 ${s.thrones[j]} 次</b><p>需要${titles[j + 1]} · 神髓 +${j + 1 + (s.thrones[j] ? 0 : 2)}</p>${control("CourtFight", j, "挑战宫主", s.level === 8 && s.office > j && !s.region && !s.mode && !s.venture && !s.trial)}</article>`,
      )
      .join("")
  );
}
