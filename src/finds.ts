import type { State } from "./world.ts";
import { action, here, season, sign } from "./roam.ts";
export const finds = () => ({
  cacheStamp: 0,
  keepsakes: [0, 0, 0],
  ruinRound: 0,
  sealStep: 0,
  excavations: 0,
});
const treasures = ["破军玉 · 攻击 +4", "玄龟印 · 防御 +3", "长生珠 · 气血 +30"];
const elements = ["木", "火", "土", "金", "水"];
export function validFinds(s: State) {
  const total = s.keepsakes.reduce((x, y) => x + y, 0);
  return (
    s.cacheStamp <= season(s) &&
    !!total === !!s.cacheStamp &&
    s.keepsakes.every((n) => n < 2) &&
    total <= s.cacheStamp &&
    s.ruinRound <= season(s) &&
    s.sealStep <= 3 &&
    (!s.sealStep || !!s.ruinRound) &&
    s.excavations <= s.ruinRound &&
    (s.sealStep !== 3 || !!s.excavations)
  );
}
export function take(s: State, j: number, i: number) {
  if (
    !here(s, j) ||
    sign(s, j) !== 2 ||
    s.cacheStamp === season(s) ||
    !Number.isInteger(i) ||
    !treasures[i]
  )
    return false;
  s.cacheStamp = season(s);
  if (s.keepsakes[i]) s.dust += 15;
  else s.keepsakes[i] = 1;
  return true;
}
export const rune = (s: State, j: number) =>
  (season(s) + j * 2 + (s.ruinRound === season(s) ? s.sealStep : 0)) % 5;
export function unlockSeal(s: State, j: number, i: number) {
  if (!here(s, j) || sign(s, j) !== 3 || !Number.isInteger(i) || !elements[i])
    return false;
  if (s.ruinRound !== season(s)) {
    s.ruinRound = season(s);
    s.sealStep = 0;
  }
  if (s.sealStep === 3) return false;
  if (i !== (rune(s, j) + 1) % 5) {
    s.sealStep = 0;
    return false;
  }
  s.sealStep++;
  if (s.sealStep === 3) {
    s.excavations++;
    s.jade += 2;
    s.blackOre += 2;
  }
  return true;
}
export function findsPage(s: State, j: number, cmd: string) {
  if (/^take[0-2]$/.test(cmd)) take(s, j, Number(cmd[4]));
  if (/^seal[0-4]$/.test(cmd)) unlockSeal(s, j, Number(cmd[4]));
  if (sign(s, j) === 2)
    return `<p>轮换前任选一件，首次获得永久生效。重复换 15 灵砂。</p>
<div class="actions">${treasures.map((v, i) => action(s, j, "take" + i, (s.keepsakes[i] ? "已藏 · " : "") + v, here(s, j) && s.cacheStamp !== season(s))).join("")}</div>${s.cacheStamp === season(s) ? "本轮已取" : ""}`;
  if (sign(s, j) !== 3) return "";
  const step = s.ruinRound === season(s) ? s.sealStep : 0;
  return step === 3
    ? "已破阵 · 灵玉 +2 玄晶 +2"
    : `<p>五行遗阵 · ${step}/3。按木 → 火 → 土 → 金 → 水 → 木相生，点选碑文所生之行。选错重来，轮换后关闭。</p>
<b>碑文 · ${elements[rune(s, j)]}</b><div class="actions">${elements.map((v, i) => action(s, j, "seal" + i, v, here(s, j))).join("")}</div><p>破阵得 2 灵玉、2 玄晶 · 历次破阵 ${s.excavations}</p>`;
}
