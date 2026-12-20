import { alive } from "./followers.ts";
import type { State } from "./world.ts";
import { control, header } from "./crossUI.ts";
const empty = () => [0, 0, 0];
export const union = () => ({
  league: 0,
  commissions: empty(),
  credits: empty(),
  contracts: empty(),
});
const leagues = [
  ["破阵盟", "击败一名跨界界主", 1, "玄晶", "blackOre", 3],
  ["巡天盟", "赢得六波跨界战斗", 6, "灵砂", "dust", 24],
  ["守望盟", "携道友赢得四波跨界战斗", 4, "界源", "essence", 8],
] as const;
export const validUnion = (s: State) =>
  s.league <= 3 &&
  s.commissions.every(
    (n, i) =>
      n <= leagues[i][2] &&
      s.credits[i] <= s.contracts[i] &&
      ((!n && !s.contracts[i] && !s.league) || !!s.passages[0]),
  );
export function serve(s: State, chief: boolean) {
  if (!s.portal || !s.league) return;
  const i = s.league - 1;
  if ((i === 0 && !chief) || (i === 2 && !s.team.some((id) => alive(s, id))))
    return;
  if (s.commissions[i] < leagues[i][2]) s.commissions[i]++;
}
export function pledge(s: State, key: string, i: number) {
  if (s.level !== 8 || !s.passages[0] || !Number.isInteger(i) || !leagues[i])
    return false;
  if (key === "crossUnionJoin" && s.league !== i + 1) {
    s.league = i + 1;
    return true;
  }
  if (s.league !== i + 1) return false;
  const [, , goal, , resource, n] = leagues[i];
  if (key === "crossUnionClaim" && s.commissions[i] === goal) {
    s.commissions[i] = 0;
    s.credits[i]++;
    s.contracts[i]++;
    return true;
  }
  if (key === "crossUnionTrade" && s.credits[i]) {
    s.credits[i]--;
    s[resource] += n;
    return true;
  }
  return false;
}
export function unionPage(s: State, key: string, i: number) {
  pledge(s, key, i);
  return (
    header("仙盟委托", s.essence) +
    "<p>灵界首胜后选择仙盟。加入即接单，离线也能推进。交付得一贡献并重接。转盟保留各盟进度和贡献，只为当前盟效力。</p>" +
    leagues
      .map(([name, task, goal, label, , n], j) => {
        const member = s.league === j + 1,
          open = s.level === 8 && !!s.passages[0];
        return `<article><b>${name} · ${member ? "效力中" : "未加入"}</b>
<p>${task} · ${s.commissions[j]}/${goal}<br>贡献 ${s.credits[j]} · 已交付 ${s.contracts[j]} 次</p>
<div class="actions">${member ? control("UnionClaim", j, "交付", open && s.commissions[j] === goal) : control("UnionJoin", j, s.league ? "转盟" : "加入", open)}
${control("UnionTrade", j, "1 贡献 · " + label + " ×" + n, member && open && !!s.credits[j])}</div></article>`;
      })
      .join("")
  );
}
