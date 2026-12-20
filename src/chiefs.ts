import { fullBattle } from "./formation.ts";
import { terrain } from "./atlas.ts";
import { lostAbove } from "./beyond.ts";
import { lords, foretold } from "./landlords.ts";
import type { State } from "./world.ts";
import { stunned } from "./paths.ts";
export const encounter = () => ({
  round: 0,
  casting: false,
  ward: 0,
  phaseBoss: 0,
  interrupted: false,
  furious: false,
});
export const records = () => ({
  ...encounter(),
  lostTo: 0,
  leftPct: 0,
  finalHit: 0,
  lossRound: 0,
});
export function validEncounter(s: State, limit: number) {
  return (
    s.phaseBoss <= 3 &&
    s.ward <= Math.ceil(limit * 0.09) &&
    s.lostTo <= 8 + lords.length &&
    s.leftPct <= 100 &&
    (s.wave === 3 ||
      (!s.ward && !s.round && !s.phaseBoss && !s.interrupted && !s.furious))
  );
}
export function sealed(s: State, freeze: number) {
  return (
    stunned(s) ||
    s.sealNext ||
    (freeze > 0 && s.turn % Math.max(3, 7 - freeze) === 0)
  );
}
export function absorb(s: State, damage: number, pierce: number, ally = false) {
  if (!ally) {
    s.round++;
    s.casting = false;
    s.interrupted = false;
  }
  if (!s.ward) return damage;
  const force = s.path === 6 ? 2 : 1;
  const blocked = Math.min(
    damage,
    Math.ceil(Math.max(0, s.ward - pierce) / force),
  );
  s.ward = Math.max(0, s.ward - pierce - blocked * force);
  return damage - blocked;
}
export function transition(s: State, deer: boolean, limit: number) {
  if (!s.enemy) {
    s.flank.fill(0);
    return;
  }
  const ratio = s.enemy / limit;
  if (deer) {
    if (!s.phaseBoss && ratio <= 0.7) {
      s.phaseBoss = 1;
      s.casting = true;
      s.flank = [1, 1, 1, 0].map((n) => n * Math.ceil(limit * 0.035));
    }
    if (s.phaseBoss < 2 && ratio <= 0.4) {
      s.phaseBoss = 2;
      s.casting = true;
      s.ward = Math.ceil(limit * 0.09);
    }
    if (ratio <= 0.15) s.phaseBoss = 3;
  } else {
    if (ratio <= 0.5 && !s.phaseBoss) {
      s.phaseBoss = 1;
      s.flank = [Math.ceil(limit * 0.055), Math.ceil(limit * 0.055), 0, 0];
    }
    if (!fullBattle(s) || (!s.rank && terrain(s) < 6 && !s.portal)) return;
    if (ratio <= 0.32 && s.phaseBoss < 2) {
      s.phaseBoss = 2;
      s.flank = [1, 1, 0, 0].map((n) => n * Math.ceil(limit * 0.055));
      s.furious = false;
    }
    if (ratio <= 0.12) {
      s.phaseBoss = 3;
      s.furious = true;
    }
  }
}
export function warning(s: State, deer: boolean) {
  if (s.interrupted) return "封招成功";
  const rage = s.furious || s.round >= 18 ? "狂暴 · " : "";
  if (deer) {
    if (s.phaseBoss === 3) return rage + "连环冲撞";
    if (s.ward) return "灵盾 " + s.ward;
    if (s.flank.some(Boolean)) return "召灵回血";
    return s.phaseBoss === 2 ? "落星光柱" : "鹿角冲撞";
  }
  const n = s.round + (s.phase < 7 ? 1 : 0);
  if (n % 4 === 2) return rage + "蓄力中";
  if (n % 4 === 3) return rage + "重斩";
  if (s.phaseBoss >= 2 && s.flank.some(Boolean)) return rage + "双影合击";
  return rage + (s.phaseBoss ? "破军横扫" : "玄甲");
}
function foretoldWithoutBlock(s: State) {
  return s.region && foretold({ ...s, interrupted: false });
}
export function retaliation(
  s: State,
  deer: boolean,
  hp: number,
  base: number,
  freeze: number,
) {
  s.interrupted = sealed(s, freeze);
  if (s.interrupted) {
    if (s.hardCut) return 0;
    // 转阶段后普通招式受到控制仍有余波，蓄力和重斩始终可以完全打断。
    if (
      !foretoldWithoutBlock(s) &&
      s.phaseBoss &&
      !s.casting &&
      (deer || s.round % 4 < 2)
    ) {
      s.interrupted = false;
      return Math.floor(base * 0.5);
    }
    return 0;
  }
  const alive = s.flank.filter(Boolean).length;
  if (deer && alive && !s.blockHeal && s.path !== 5 && !s.poison)
    s.enemy = Math.min(hp, s.enemy + Math.ceil(hp * 0.006 * alive));
  if (!deer && s.phaseBoss && alive === 0) s.furious = true;
  let factor = 1;
  // 灵鹿施术时停止本体普攻，召唤回合只结算每只幼灵 3 点伤害。
  if (s.casting) return s.ward ? 0 : Math.min(3 * alive, base);
  if (deer) factor = s.phaseBoss === 3 ? 1.55 : s.phaseBoss === 2 ? 1.15 : 1;
  else if (s.round % 4 === 2) factor = 0;
  else if (s.round % 4 === 3) factor = 1.95;
  else if (s.phaseBoss) factor = 1.14;
  if (!deer && s.phaseBoss >= 2) factor *= 1 + 0.08 * alive;
  if (s.round >= 18 || s.furious) factor *= 1.18;
  return Math.round(base * factor);
}
export function report(s: State, names: string[]) {
  if (!s.lostTo) return "";
  const tip = s.portalLoss
    ? "尝试封招、修复装备或调整主修法则。"
    : s.lostTo > 8
      ? lords[s.lostTo - 9][2]
      : s.lostTo === 4
        ? "毒修压制治疗，火修破盾。"
        : s.lostTo === 8
          ? "冰修第三击可封重斩，体修可减伤。"
          : "用雷修清理侧翼或强化防具。";
  return (
    "上次败于" +
    (s.portalLoss
      ? lostAbove(s)
      : s.lostTo > 8
        ? lords[s.lostTo - 9][0]
        : names[s.lostTo - 1]) +
    " · 剩余 " +
    s.leftPct +
    "% · 最后一击 " +
    s.finalHit +
    (s.lossRound ? " · 第 " + s.lossRound + " 回合" : "") +
    "。" +
    tip
  );
}
