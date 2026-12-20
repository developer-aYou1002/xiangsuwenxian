import { explore, spawn, danger, type State } from "./world.ts";
import { action, here, season, sign, signs } from "./roam.ts";
export const frontier = () => ({
  fieldRound: 0,
  kings: 0,
  kingStamp: 0,
  auraUntil: 0,
  auraStamp: 0,
});
export const clash = (s: State) =>
  s.fieldRound ? (s.fieldRound + s.region - 2) % 10 : -1;
export const validFrontier = (s: State) =>
  s.kingStamp <= season(s) &&
  s.auraStamp <= season(s) &&
  s.auraUntil <= s.elapsedTicks + 600 &&
  Boolean(s.kings) === Boolean(s.kingStamp) &&
  s.kings <= s.kingStamp &&
  (!s.fieldRound ||
    (s.region > 0 &&
      s.fieldRound <= season(s) &&
      clash(s) === 0 &&
      s.kingStamp < s.fieldRound));
export function enlist(s: State, j: number) {
  if (
    !here(s, j) ||
    sign(s, j) !== 0 ||
    s.kingStamp === season(s) ||
    s.fieldRound ||
    !explore(s, j)
  )
    return false;
  s.fieldRound = season(s);
  s.enemy = danger(s).hp;
  spawn(s);
  return true;
}
export function victory(s: State) {
  if (!s.fieldRound) return "";
  s.kingStamp = s.fieldRound;
  s.kings++;
  s.blackOre += 3;
  s.dust += 12;
  return "妖王伏诛 · 玄晶 +3 灵砂 +12";
}
export function breathe(s: State, j: number) {
  if (!here(s, j) || sign(s, j) !== 1 || s.auraStamp === season(s))
    return false;
  s.auraStamp = season(s);
  s.auraUntil = s.elapsedTicks + 600;
  return true;
}
export function frontierPage(s: State, j: number, cmd: string) {
  const k = sign(s, j);
  if (cmd === "hunt") enlist(s, j);
  if (cmd === "breathe") breathe(s, j);
  const notice =
    (s.fieldRound
      ? "<p>" + signs[clash(s)] + " · 第 " + (s.wave + 1) + " 波</p>"
      : "") +
    (s.auraUntil > s.elapsedTicks
      ? "<p>复苏 · 剩余 " +
        Math.ceil((s.auraUntil - s.elapsedTicks) / 10) +
        " 秒</p>"
      : "");
  if (k === 0)
    return (
      notice +
      "<p>四名侧翼来袭，妖王气血翻倍、攻击 +40%。完成得 3 玄晶与 12 灵砂。累计讨伐 " +
      s.kings +
      " 次。</p><p>切换至当地战斗，离开或败退中止。限时入场，已参战可打完。</p>" +
      action(
        s,
        j,
        "hunt",
        s.kingStamp === season(s) ? "已讨伐" : "出击 · 兽潮",
        here(s, j) &&
          !s.fieldRound &&
          !s.mode &&
          !s.trial &&
          !s.venture &&
          s.kingStamp !== season(s),
      )
    );
  if (k === 1)
    return (
      notice +
      "<p>引气后 60 秒内战斗修为和随队历练翻倍。</p>" +
      action(
        s,
        j,
        "breathe",
        s.auraStamp === season(s) ? "已引气" : "引气入体",
        here(s, j) && s.auraStamp !== season(s),
      )
    );
  return notice;
}
