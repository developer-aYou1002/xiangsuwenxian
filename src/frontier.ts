import { travel, type State } from "./world.ts";
import { action, here, season, sign, signs } from "./roam.ts";
export const frontier = () => ({
  fieldRound: 0,
  rescues: 0,
  rescueStamp: 0,
  repelled: 0,
  demonStamp: 0,
  kings: 0,
  kingStamp: 0,
  auraUntil: 0,
  auraStamp: 0,
});
export const clash = (s: State) =>
  s.fieldRound ? (s.fieldRound + s.region - 2) % 10 : -1;
export const validFrontier = (s: State) =>
  !!s.rescues === !!s.rescueStamp &&
  !!s.repelled === !!s.demonStamp &&
  !!s.auraStamp === !!s.auraUntil &&
  s.rescues <= s.rescueStamp &&
  s.rescueStamp <= season(s) &&
  s.repelled <= s.demonStamp &&
  s.demonStamp <= season(s) &&
  s.kingStamp <= season(s) &&
  s.auraStamp <= season(s) &&
  s.auraUntil <= s.elapsedTicks + 600 &&
  Boolean(s.kings) === Boolean(s.kingStamp) &&
  s.kings <= s.kingStamp &&
  (!s.fieldRound ||
    (s.region > 0 &&
      s.fieldRound <= season(s) &&
      ((clash(s) === 0 && s.kingStamp < s.fieldRound) ||
        (clash(s) === 4 && s.demonStamp < s.fieldRound))));
export function enlist(s: State, j: number, kind = 0) {
  if (
    !here(s, j) ||
    ![0, 4].includes(kind) ||
    sign(s, j) !== kind ||
    (kind ? s.demonStamp : s.kingStamp) === season(s) ||
    s.fieldRound ||
    s.mode ||
    !travel(s, s.stage, 3, j + 1, season(s))
  )
    return false;
  return true;
}
export function victory(s: State) {
  if (!s.fieldRound) return "";
  if (clash(s) === 4) {
    s.demonStamp = s.fieldRound;
    s.repelled++;
    s.jade += 3;
    s.ore += 18;
    if (s.hall) s.renown += 4;
    return "魔道退散 · 灵玉 +3 玄铁 +18";
  }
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
export function relief(s: State, j: number, medicine: boolean) {
  const resource = medicine ? "herbs" : "timber",
    cost = medicine ? 12 : 6;
  if (
    !here(s, j) ||
    sign(s, j) !== 8 ||
    s.rescueStamp === season(s) ||
    s[resource] < cost
  )
    return false;
  s[resource] -= cost;
  s.rescues++;
  s.rescueStamp = season(s);
  if (s.hall) s.renown += 5;
  if (medicine) s.dust += 10;
  else s.ore += 12;
  return true;
}
export function frontierPage(s: State, j: number, cmd: string) {
  const k = sign(s, j);
  if (cmd === "hunt") enlist(s, j);
  if (cmd === "breathe") breathe(s, j);
  if (cmd === "repel") enlist(s, j, 4);
  if (cmd === "aid" || cmd === "repair") relief(s, j, cmd === "aid");
  const notice =
    (s.fieldRound
      ? "<p>" + signs[clash(s)] + " · 第 " + (s.wave + 1) + " 波</p>"
      : "") +
    (s.auraUntil > s.elapsedTicks
      ? "<p>复苏 · 剩余 " +
        Math.ceil((s.auraUntil - s.elapsedTicks) / 10) +
        " 秒</p>"
      : "");
  if (k === 4)
    return (
      notice +
      "<p>魔将反击命中时吸走 15 内力，回复 6% 气血。封招可阻止。击退后获 3 灵玉、18 玄铁，有自建宗门另得 4 声望。累计击退 " +
      s.repelled +
      " 次。</p><p>切换到当地战斗，离开或败退中止。</p>" +
      action(
        s,
        j,
        "repel",
        s.demonStamp === season(s) ? "已击退" : "迎击魔将",
        here(s, j) &&
          !s.fieldRound &&
          !s.mode &&
          !s.trial &&
          !s.venture &&
          s.demonStamp !== season(s),
      )
    );
  if (k === 8) {
    const ok = here(s, j) && s.rescueStamp !== season(s);
    return (
      notice +
      "<p>" +
      (season(s) % 2 ? "天剑门" : "玄武堂") +
      "山门遭袭，伤员缺药，寨墙将倾。任选一项支援，自建宗门另获 5 声望。</p><p>药草 " +
      s.herbs +
      " · 灵木 " +
      s.timber +
      " · 累计支援 " +
      s.rescues +
      " 次</p>" +
      (s.rescueStamp === season(s)
        ? "已驰援"
        : '<div class="actions">' +
          action(s, j, "aid", "送药 12 · 得 10 砂", ok && s.herbs >= 12) +
          action(s, j, "repair", "修墙 6 木 · 得 12 铁", ok && s.timber >= 6) +
          "</div>")
    );
  }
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
