import type { Gear } from "./loot.ts";
import type { State } from "./world.ts";
import { effect } from "./infusion.ts";
import { stunned } from "./paths.ts";
export const umbral = () => ({
  blackOre: 0,
  escaped: false,
  flameTicks: 0,
  ghosts: 0,
});
export const validUmbral = (s: State) => s.flameTicks <= 30 && s.ghosts <= 3;
export const legends = [
  ["万剑匣", "每三击召来飞剑，额外造成攻击 75% 的伤害。"],
  ["逆鳞甲", "每关首次致命伤保留 1 血。"],
  ["雷神戒", "每击向所有侧翼传导雷电，每跳保留 70% 威力。"],
  ["饮血魔刀", "战斗中放弃主角的其他治疗，每击吸取伤害的 30%。"],
  ["寒霜剑", "对冻结目标必定暴击。"],
  [
    "凤凰羽衣",
    "每关首次致命伤化凤 3 秒，期间免死，攻击提升 50%。与逆鳞共用次数。",
  ],
  ["九幽幡", "每过一波收一魂，每魂追击 12% 攻击，回营清空。"],
  ["时光玉佩", "每八击重置主角主动技能冷却。"],
  ["赌徒骰子", "主目标伤害在 55% 至 165% 间浮动。"],
];
export function hasDark(s: State, id: number) {
  return s.outfit.some((n) => {
    if (!n) return false;
    const g = s.bag.find((v) => v.id === n);
    return g?.dark === id && (!s.mode || !!g.durability);
  });
}
export const frozenCrit = (s: State) =>
  hasDark(s, 5) && (effect(s) === 2 || (s.path === 7 && stunned(s)));
export function imbue(s: State, g: Gear, n: number) {
  if (
    !Number.isInteger(n) ||
    !legends[n - 1] ||
    g.dark ||
    s.blackOre < 5 ||
    !s.bag.includes(g)
  )
    return false;
  s.blackOre -= 5;
  g.dark = n;
  g.locked = true;
  return true;
}
export function darkStrike(
  s: State,
  ids: number[],
  atk: number,
  damage: number,
) {
  if (ids.includes(8) && s.turn % 8 === 0) s.heroCD.fill(0);
  const bonus =
    (ids.includes(1) && s.turn % 3 === 0 ? 75 : 0) +
    (ids.includes(7) ? s.ghosts * 12 : 0);
  const scale = ids.includes(9)
    ? 55 + ((Math.imul(s.turn, 2654435761) >>> 8) % 111)
    : 100;
  return Math.floor(
    ((damage + Math.ceil((atk * bonus) / 100)) *
      scale *
      (s.flameTicks ? 1.5 : 1)) /
      100,
  );
}
export function endure(s: State, hit: number) {
  if (!s.hp || hit < s.hp) return hit;
  if (s.flameTicks) return s.hp - 1;
  if (s.escaped) return hit;
  if (hasDark(s, 6)) s.flameTicks = 30;
  else if (!hasDark(s, 2)) return hit;
  s.escaped = true;
  return s.hp - 1;
}
export function siphon(s: State, healing: number, drain: number, max: number) {
  const j = s.front.length;
  const restored = s.totals[j] - healing;
  const baseline = Math.max(0, s.hp - Math.max(0, restored));
  s.hp = Math.min(max, baseline + drain);
  s.totals[j] = healing + s.hp - baseline;
}
