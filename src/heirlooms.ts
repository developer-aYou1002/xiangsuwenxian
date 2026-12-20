import type { State } from "./world.ts";
import { choice, ledger } from "./affection.ts";
export const heirlooms = () => ({ personalArms: ledger() });
export const validHeirlooms = (s: State) =>
  s.personalArms.every((v, i) => !v || (v <= 3 && s.questStep[i] >= 2));
export const traditions = [
  ["燎原", "赤寨长枪", "每三击", 90],
  ["春芽", "照夜药伞", "主角气血未满时", 35],
  ["鹰目", "归鸿弓", "迎战首领时", 55],
  ["镇岳", "守冢符印", "每四击", 120],
  ["凝霜", "家书寒刃", "封招或打断时", 85],
  ["余韵", "渡江笛", "内力至少一半时", 45],
  ["回甘", "百草铃", "每两击", 60],
  ["追影", "双印匕", "敌方气血不足三成时", 95],
  ["磐心", "镇塔盾", "自身负伤时", 50],
  ["蛾舞", "碧烟盏", "敌方中毒时", 55],
  ["问锋", "无名双剑", "场上有侧翼时", 60],
  ["幻灯", "九愿灯", "暴击时", 100],
] as const;
export function forgeArm(s: State, i: number) {
  const level = s.personalArms[i],
    n = level + 1;
  if (
    !Number.isInteger(i) ||
    !(s.questStep[i] >= 2) ||
    level >= 3 ||
    s.ore < 6 * n ||
    s.gold < 300 * n
  )
    return false;
  s.ore -= 6 * n;
  s.gold -= 300 * n;
  s.personalArms[i]++;
  return true;
}
export function edge(s: State, i: number) {
  return s.personalArms[i] * (s.questStep[i] === 2 ? 4 : 3);
}
export function talent(
  s: State,
  i: number,
  critical: boolean,
  max: number,
  limit: number,
) {
  if (s.questStep[i] < 2) return 0;
  const n = s.attacks[i];
  const trigger = [
    n % 3 === 0,
    s.hp < max,
    s.wave === 3,
    n % 4 === 0,
    s.sealNext || s.interrupted,
    s.inner >= 50,
    n % 2 === 0,
    s.enemy * 10 < limit * 3,
    s.wounds[i] > 0,
    s.poison > 0,
    s.flank.some(Boolean),
    critical,
  ][i];
  return trigger ? traditions[i][3] + 10 * s.personalArms[i] : 0;
}
export function armsPage(s: State, i: number) {
  const [name, weapon, trigger, pct] = traditions[i],
    lv = s.personalArms[i],
    n = lv + 1;
  const unlocked = s.questStep[i] >= 2;
  const bonus = s.questStep[i] === 2 ? "每阶攻击 +4" : "每阶攻击 +3、防御 +1";
  return `<article><b>天赋 · ${name}　${unlocked ? "已领悟" : "完成委托解锁"}</b>
<p>${trigger}追加自身攻击的 ${pct + 10 * lv}% 伤害。</p><b>专武 · ${weapon} ${lv}/3</b>
<p>${unlocked ? bonus : "第一结局每阶攻击 +4，第二结局每阶攻击 +3、防御 +1"}。每阶天赋倍率再加 10 个百分点。自动生效，不占行囊。</p>
${unlocked && lv < 3 ? choice(i, "forge", (lv ? "淬炼" : "铸造") + " · " + n * 6 + " 铁 " + n * 300 + " 铜", s.ore >= 6 * n && s.gold >= 300 * n) : ""}</article>`;
}
