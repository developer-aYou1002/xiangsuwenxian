import { gates } from "./beyond.ts";
import { halls } from "./court.ts";
import { foes, type State } from "./world.ts";
import { lords } from "./landlords.ts";
import { spiritIndex } from "./spire.ts";
import { grades } from "./loot.ts";
const counts = (n: number) => Array<number>(n).fill(0);
export const farm = () => ({
  farmTicks: 0,
  farmGold: 0,
  farmXp: 0,
  lootGrades: counts(7),
  bagged: 0,
  smelted: 0,
  bossKills: counts(45),
  bossKept: counts(45),
  bossDark: counts(45),
  bossRare: counts(45),
});
const total = (a: number[]) => a.reduce((x, y) => x + y, 0);
export function validFarm(s: State) {
  return (
    total(s.lootGrades) === s.bagged + s.smelted &&
    total(s.bossKept) <= s.bagged &&
    total(s.bossKills) - total(s.bossKept) <= s.smelted &&
    total(s.bossRare) <= total(s.lootGrades.slice(3)) &&
    s.bossKills.every(
      (n, i) => Math.max(s.bossKept[i], s.bossRare[i], s.bossDark[i]) <= n,
    )
  );
}
export function recordDrop(
  s: State,
  grade: number,
  dark: number,
  kept: boolean,
  foe: number,
) {
  s.lootGrades[grade]++;
  if (kept) s.bagged++;
  else s.smelted++;
  if (foe < 0) return;
  const gate = spiritIndex(s);
  const i = s.palace
    ? 40 + s.palace
    : s.portal
      ? 28 + s.portal
      : s.nightRun
        ? 28
        : gate >= 0
          ? 18 + gate
          : s.region
            ? 7 + s.region
            : foe;
  s.bossKills[i]++;
  if (kept) s.bossKept[i]++;
  if (dark) s.bossDark[i]++;
  if (grade >= 3) s.bossRare[i]++;
}
export function farmPage(s: State, key: string) {
  if (key === "farmReset") Object.assign(s, farm());
  const names = [
    ...foes,
    ...lords.map((l) => l[0]),
    ...lords.map((l) => "塔·" + l[0]),
    "月蚀夜魇",
    ...gates.map((g) => g[1]),
    ...halls.map((h) => h + "宫主"),
  ];
  const rate = (n: number) =>
    s.farmTicks
      ? Math.round((n * 36000) / s.farmTicks).toLocaleString("zh-CN")
      : "—";
  const row = (name: string, n: number) =>
    "<p>" + name + "　" + n + "　<b>" + rate(n) + " / 时</b></p>";
  const button = (id: string, label: string) =>
    '<button data-do="extra" data-section="farmPage" data-key="' +
    id +
    '">' +
    label +
    "</button>";
  return (
    "<h2>刷宝战报</h2><p>累计战斗 " +
    (s.farmTicks / 10).toFixed(1) +
    " 秒 · 含离线战斗。每小时按样本折算，短期波动较大。</p>" +
    row("装备掉落", total(s.lootGrades)) +
    row("铜钱", s.farmGold) +
    row("修为", s.farmXp) +
    row("首领击杀", total(s.bossKills)) +
    "<h3>入囊 " +
    s.bagged +
    " · 直接化砂 " +
    s.smelted +
    "</h3><p>" +
    grades.map((name, i) => name + " " + s.lootGrades[i]).join("　") +
    "</p><p>按掉落时记录，后续替换和手动分解不回扣。兑换不计入掉落。</p>" +
    "<h3>掉装首领</h3>" +
    (s.bossKills
      .map((n, i) =>
        n
          ? "<p><b>" +
            names[i] +
            "</b>　击杀 " +
            n +
            " · 入囊 " +
            s.bossKept[i] +
            "<br>法器以上（含） " +
            s.bossRare[i] +
            " · 暗金 " +
            s.bossDark[i] +
            "</p>"
          : "",
      )
      .join("") || "<p>尚无首领掉落</p>") +
    '<div class="actions">' +
    (key === "farmConfirm"
      ? button("farmReset", "确认清空战报") + button("farmPage", "取消")
      : button("farmConfirm", "重新统计")) +
    "</div>"
  );
}
