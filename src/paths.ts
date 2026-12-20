import { develop } from "./branches.ts";
import { elementBoost } from "./climate.ts";
import { talent } from "./beasts.ts";
import { alive } from "./followers.ts";
import type { State } from "./world.ts";
import { active } from "./training.ts";
import { loadout } from "./loot.ts";
export const paths = () => ({ path: 0, charges: 0, rebound: 0 });
export const pathsInfo = [
  ["散修", "沿用基础战斗，无额外效果。", ""],
  [
    "剑修",
    "每三击追加飞剑，暴击也能触发。",
    "万剑归宗 · 林知秋 · 苍雷 · 水灵根",
  ],
  ["体修", "减伤蓄劲，下次出拳反震。", "回春功 · 沈青璃 · 玄将 · 木灵根"],
  [
    "魔修",
    "每击献祭剩余气血的 4%，越残血伤害越高，命中吸血。",
    "血煞诀 · 苏红绫 · 玄将 · 火灵根",
  ],
  [
    "雷修",
    "雷链波及全体，敌人越多越强，四击一麻痹。雨天增伤 12%，雷暴增伤 25%。",
    "追风步 · 云知月 · 苍雷 · 水灵根",
  ],
  [
    "毒修",
    "每击叠毒，三击引爆。毒伤压制灵鹿回复。",
    "五毒经 · 林知秋 · 鹿鸣 · 木灵根",
  ],
  [
    "火修",
    "叠加灼烧，第四击引爆全场，擅长破盾。",
    "落叶剑法 · 苏红绫 · 赤霄 · 火灵根",
  ],
  [
    "冰修",
    "三击冻结一次，下一击碎冰。可打断蓄力。雾天增伤 12%，雪天增伤 25%。",
    "追风步 · 云知月 · 寒霜 · 水灵根",
  ],
  [
    "御兽",
    "召唤双灵随击，灵狐等级与两名道友提升威力。",
    "回春功 · 沈青璃 · 鹿鸣 · 木灵根",
  ],
];
const links = [
  [0, 0, 0, 0],
  [5, 3, 2, 3],
  [3, 2, 4, 2],
  [2, 1, 4, 1],
  [1, 4, 2, 3],
  [4, 3, 3, 2],
  [0, 1, 0, 1],
  [1, 4, 1, 3],
  [3, 2, 3, 2],
];
export const suit = (id: number) => links[id][2];
export function resonance(s: State, id: number, sets = loadout(s).sets) {
  const [book, friend, family, root] = links[id];
  return (
    Number(!!active(s, book)) +
    Number(alive(s, friend)) +
    Number(sets[family] > 0) +
    Number(s.root === root)
  );
}
export function switchPath(s: State, id: number) {
  if (!Number.isInteger(id) || !pathsInfo[id] || s.path === id) return false;
  s.path = id;
  s.charges = 0;
  s.rebound = 0;
  return true;
}
export const stunned = (s: State) =>
  s.charges > 0 &&
  ((s.path === 4 && s.charges % 4 === 0) ||
    (s.path === 7 && s.charges % 3 === 0));
export function mitigate(s: State, incoming: number) {
  if (s.spirit === 5) incoming = Math.max(0, incoming - talent(s, 4));
  if (s.wave !== 3 && stunned(s)) return 0;
  if (s.path !== 2) return incoming;
  const blocked = Math.floor(incoming * (0.15 + resonance(s, 2) * 0.06));
  s.rebound = blocked;
  return incoming - blocked;
}
export function pathHit(
  s: State,
  base: number,
  crit: boolean,
  max: number,
  sets: number[],
) {
  let amount = base,
    area = s.spirit === 7 ? talent(s, 6) : 0;
  if (!s.path) return { amount, area };
  const n = (s.charges = (s.charges % 60) + 1);
  const power = 0.4 + 0.28 * resonance(s, s.path, sets);
  const bonus = (ratio: number) => Math.ceil(power * base * ratio);
  const add = develop(s, base, crit, max);
  amount += add.hit;
  area += add.area;
  switch (s.path) {
    case 1:
      if (crit || n % 3 === 0) amount += bonus(0.35);
      break;
    case 2:
      amount += s.rebound;
      s.rebound = 0;
      break;
    case 3:
      s.totals[s.front.length] += Math.floor(s.hp * 0.04); // 抵消血修献祭，战报只计实际回复
      s.hp -= Math.floor(s.hp * 0.04);
      amount += bonus(0.1 + 0.5 * (1 - s.hp / max));
      s.hp = Math.min(max, s.hp + Math.ceil(amount * power * 0.04));
      break;
    case 4:
      area += bonus(0.42);
      amount += bonus(0.04 + 0.065 * s.flank.filter(Boolean).length);
      break;
    case 5:
      s.poison = Math.min(60, s.poison + Math.ceil(power * 4));
      if (n % 3 === 0) {
        amount += s.poison * 2;
        s.poison = 0;
      }
      break;
    case 6:
      amount += bonus(0.05 * (n % 4 || 4));
      if (n % 4 === 0) area += bonus(0.95);
      break;
    case 7:
      if (n > 1 && n % 3 === 1) amount += bonus(0.38);
      break;
    case 8:
      amount += Math.ceil(
        power *
          (4 + 3 * s.pet + 3 * s.team.filter((id) => alive(s, id)).length),
      );
      break;
  }
  const boost = elementBoost(s);
  if (boost) {
    amount += Math.floor((amount * boost) / 100);
    if (s.path === 4)
      area += Math.floor(
        ((area - (s.spirit === 7 ? talent(s, 6) : 0)) * boost) / 100,
      );
  }
  return { amount, area };
}
