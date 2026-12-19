import type { State } from "./world.ts";
import { healLowest } from "./followers.ts";
import { defaults } from "./tactics.ts";
export const legends = () => ({ chapters: [0, 0, 0, 0, 0, 0, 0, 0] });
export const tales = [
  [
    "沐清雪",
    "霜落 · 每三击冻结",
    "冰湖裂开时，剑下还压着半封家书。",
    "过第四关",
    "潜入冰湖取信",
  ],
  [
    "洛音尘",
    "清商 · 每击加 8 内力",
    "十年前我吹过这支曲子，只有渡口的老人记得。",
    "完成一张通缉",
    "把遗落的竹笛还给她",
  ],
  [
    "白灵儿",
    "玉露 · 每两击治疗残血者",
    "这株药只够救一个人。我把它给了追兵。",
    "完成一次派遣",
    "陪她送药下山",
  ],
  [
    "夜幽兰",
    "影袭 · 敌血低于三成追加三倍攻击",
    "城中贴满我的画像，落款却是我自己的字。",
    "进入剑冢并结算悬赏",
    "比对两枚官印",
  ],
  [
    "姜若璃",
    "金壁 · 每击增仇恨，受伤减少两成",
    "盾上这道裂纹，替我挡过一场山崩。",
    "登塔一层",
    "合力守住塔门",
  ],
  [
    "唐紫烟",
    "蛊烟 · 每击叠 6 毒",
    "秘境里的瘴气，是师父留给我的最后一道药题。",
    "通关青竹秘境",
    "点燃解瘴香",
  ],
  [
    "叶倾城",
    "千锋 · 每击对侧翼追加一次攻击",
    "剑冢有一把无名剑。我想让它自己挑主人。",
    "打通十二关",
    "归剑入鞘",
  ],
  [
    "九尾灵姬",
    "幻火 · 每三击追加四倍攻击",
    "你放走的那只纸狐，今夜替你点亮了九盏灯。",
    "飞升且携灵兽游历",
    "循灯赴约",
  ],
];
export function visible(s: State, j: number) {
  return [
    s.unlocked >= 4,
    s.solved > 0,
    s.returned > 0,
    s.unlocked >= 8 && s.solved > 0,
    s.tower > 0,
    s.ruins > 0,
    s.clears > 0,
    s.level === 8 && !!s.spirit,
  ][j];
}
// 首次结缘时扩容，原有队伍、装备归属和战报的三列各自保留。
export function expand(s: State) {
  if (s.bond.length === 12) return;
  const extra = Array(8).fill(0);
  for (const row of [
    s.bond,
    s.relic,
    s.allyLevel,
    s.allyXP,
    s.allyRealm,
    s.cooldown,
    s.attacks,
    s.wounds,
    s.front,
    s.threat,
    s.destiny,
    s.spellCD,
    s.lastSpell,
  ])
    row.push(...extra);
  s.racks.push(...Array(80).fill(0));
  for (let j = 0; j < 8; j++) {
    const [rules, order] = defaults(s.strategy);
    s.rules.push(...rules);
    s.order.push(...order);
  }
  for (const row of [s.previous, s.totals])
    for (const k of [15, 10, 5]) row.splice(k, 0, ...extra);
}
export function story(s: State, j: number) {
  if (!Number.isInteger(j) || !tales[j]) return false;
  if (!s.chapters[j] && visible(s, j)) {
    s.chapters[j] = 1;
    return true;
  }
  if (s.chapters[j] !== 1) return false;
  expand(s);
  s.chapters[j] = 2;
  s.bond[4 + j] = 1;
  return true;
}
export function validLegends(s: State) {
  return s.chapters.every((n, j) => n <= 2 && (n === 2) === !!s.bond[4 + j]);
}
export function signature(
  s: State,
  id: number,
  n: number,
  p: number,
  max: number,
  limit: number,
) {
  const effect = { damage: 0, area: 0 };
  switch (id) {
    case 5:
      if (n % 3 === 0) s.sealNext = true;
      break;
    case 6:
      s.inner = Math.min(100, s.inner + 8);
      break;
    case 7:
      if (n % 2 === 0) healLowest(s, max, p * 2);
      break;
    case 8:
      if (s.enemy && s.enemy * 10 < limit * 3) effect.damage = p * 3;
      break;
    case 9:
      s.threat[id] = Math.min(1000, s.threat[id] + 100);
      break;
    case 10:
      s.poison = Math.min(60, s.poison + 6);
      break;
    case 11:
      effect.area = p;
      break;
    case 12:
      if (n % 3 === 0) effect.damage = 4 * p;
      break;
  }
  return effect;
}
