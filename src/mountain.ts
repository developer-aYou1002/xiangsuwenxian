import { army } from "./regiment.ts";
import type { State } from "./world.ts";
import { guildButton } from "./guild.ts";
import { available, enlist, deploy, finish } from "./surge.ts";
export const mountain = () => ({
  rampart: 0,
  stanceMode: 0,
  defenses: 0,
  guardWave: 0,
  wardens: 0,
});
export const validMountain = (s: State) =>
  s.rampart <= s.hall &&
  (s.rampart
    ? s.stanceMode >= 1 && s.stanceMode <= 3
    : !s.stanceMode && !s.defenses) &&
  (s.venture === 7
    ? s.rampart > 0 && s.guardWave < 3 && s.wardens <= s.followers
    : !s.guardWave && !s.wardens);
const stances = ["", "金钟阵", "诛邪阵", "回春阵"];
const tactics = ["", "防线增加 25%", "攻击增加 20%", "每两秒修复 6% 防线"];
const idle = (s: State) => s.followers - s.assignment.filter(Boolean).length;
const price = (s: State) => 4 * (1 + s.rampart);
function wave(s: State) {
  deploy(s, 30 + s.guardWave * 10, [100, 180, 290][s.guardWave]);
}
export function defend(s: State, key: string, i: number) {
  if (!s.hall || s.venture) return false;
  if (
    key === "buildWard" &&
    s.rampart < s.hall &&
    s.ore >= price(s) &&
    s.gold >= price(s) * 30
  ) {
    s.gold -= price(s) * 30;
    s.ore -= price(s);
    s.rampart++;
    s.stanceMode ||= 1;
    return true;
  }
  if (!s.rampart) return false;
  if (key === "stance" && [1, 2, 3].includes(i)) {
    s.stanceMode = i;
    return true;
  }
  if (key !== "guardHill" || !available(s)) return false;
  enlist(s, 7);
  s.wardens = idle(s);
  s.armor += s.wardens * 2 + army(s).armor;
  s.force += s.wardens * 5 + army(s).attack;
  wave(s);
  return true;
}
export function empower(s: State) {
  if (!s.rampart || ![1, 7].includes(s.venture)) return;
  s.fortMax += 50 * s.rampart;
  s.armor += 3 * s.rampart;
  if (s.stanceMode === 1) s.fortMax = Math.floor(s.fortMax * 1.25);
  if (s.stanceMode === 2) s.force = Math.ceil(s.force * 1.2);
}
export function pulseWard(s: State) {
  if (
    [1, 7].includes(s.venture) &&
    s.stanceMode === 3 &&
    s.clockwise % 20 === 0
  )
    s.fort = Math.min(s.fortMax, s.fort + Math.ceil(s.fortMax * 0.06));
}
export function protectedHill(s: State) {
  if (++s.guardWave < 3) {
    wave(s);
    return;
  }
  s.defenses++;
  finish(s, 1, {
    renown: 5,
    dust: 15 * (s.rank + 1),
    gold: 300 * (s.rank + 1),
  });
}
export function wardPanel(s: State) {
  const fee = price(s),
    ok = s.rampart < s.hall;
  return `<article><b>护山大阵 · ${s.rampart}/5 阶</b><p>玄铁 ${s.ore} · 阵阶受大殿等级限制。每阶防线 +50、护甲 +3，守山和兽潮均生效。</p>
 ${guildButton("buildWard", 0, ok ? (s.rampart ? "升级" : "筑阵") + " · " + fee + " 铁 " + fee * 30 + " 铜" : s.hall === 5 ? "已满阶" : "先扩建大殿", ok && !s.venture && s.gold >= fee * 30 && s.ore >= fee)}
 <p>${s.rampart ? stances[s.stanceMode] + " · " + tactics[s.stanceMode] : "筑阵后选择阵法"}</p>
 <div class="actions">${stances
   .slice(1)
   .map((n, j) =>
     guildButton(
       "stance",
       j + 1,
       n,
       !!s.rampart && !s.venture && s.stanceMode !== j + 1,
     ),
   )
   .join("")}</div></article>
 <article><b>山门保卫战 · 已守住 ${s.defenses} 次</b><p>三波连战，防线不重置。出发时留守 ${idle(s)} 人，每人攻击 +5、护甲 +2。兵种另加攻击 ${army(s).attack}、护甲 ${army(s).armor}。胜利获 5 声望、${15 * (s.rank + 1)} 灵砂及 ${300 * (s.rank + 1)} 铜。</p>
 ${guildButton("guardHill", 0, s.venture ? "试炼进行中" : !available(s) ? "请先返回主线" : "出阵守山", available(s) && !!s.rampart)}</article>`;
}
