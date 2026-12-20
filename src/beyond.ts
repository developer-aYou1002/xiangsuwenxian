import type { State } from "./world.ts";
export const beyond = () => ({
  portal: 0,
  lastPortal: 0,
  portalLoss: 0,
  passages: Array<number>(12).fill(0),
  essence: 0,
  repeatGate: false,
});
export const skiesAbove = ["灵界", "仙界", "神界", "混沌界"];
// 地名、守关者、场景、首领图集、四波敌人。
export const gates = [
  ["听泉谷", "照水灵狐", 0, 1, [0, 5, 1, 3]],
  ["藏风泽", "青岚木魁", 1, 0, [1, 4, 2, 7]],
  ["栖霞台", "衔月霜鸾", 6, 6, [5, 2, 6, 3]],
  ["瑶池渡", "凌波蛟仙", 8, 8, [5, 4, 2, 3]],
  ["白玉京", "金甲仙将", 5, 5, [6, 1, 4, 7]],
  ["太清殿", "玄天剑尊", 9, 3, [2, 6, 5, 7]],
  ["日轮山", "曜火神君", 7, 7, [4, 1, 5, 7]],
  ["雷泽原", "破军雷兽", 2, 2, [0, 6, 4, 3]],
  ["封神台", "镇霄神王", 9, 9, [5, 2, 6, 7]],
  ["无光海", "吞星冥使", 4, 4, [1, 2, 4, 3]],
  ["逆流渊", "断时魔蛟", 8, 8, [6, 4, 5, 7]],
  ["太初墟", "混沌天尊", 3, 9, [2, 5, 6, 7]],
] as const;
export const edicts = [
  "凝盾 · 反击后生成 4% 气血的护盾",
  "断流 · 反击扣 20 内力",
  "天罚 · 每三轮反击伤害提高 40%",
  "归墟 · 反击汲取 3% 气血，每三轮增伤 40%",
];
export function backlash(s: State, amount: number, max: number) {
  if (!s.portal || s.wave !== 3 || !amount || s.interrupted || !s.enemy)
    return amount;
  if (s.palace && s.round % 2 === 0) amount = Math.ceil(amount * 1.25);
  const realm = Math.floor((s.portal - 1) / 3);
  if (realm === 0) s.ward = Math.max(s.ward, Math.ceil(max * 0.04));
  if (realm === 1) s.inner = Math.max(0, s.inner - 20);
  if (realm === 3 && s.path !== 5 && !s.poison)
    s.enemy = Math.min(max, s.enemy + Math.ceil(max * 0.03));
  return realm >= 2 && s.round % 3 === 0 ? Math.ceil(amount * 1.4) : amount;
}
export const titleOf = (id: number) =>
  skiesAbove[Math.floor((id - 1) / 3)] + " · " + gates[id - 1][0];
export const accessible = (s: State, j: number) =>
  Number.isInteger(j) &&
  !!gates[j] &&
  s.level === 8 &&
  (j === 0 || s.passages[j - 1] > 0);
export const validBeyond = (s: State) =>
  s.portalLoss <= 16 &&
  s.lastPortal <= gates.length &&
  (!s.portal ||
    (s.mode === 1 &&
      !s.region &&
      !s.nightRun &&
      !s.venture &&
      !s.trial &&
      accessible(s, s.portal - 1))) &&
  s.passages.every(
    (n, j) =>
      !n ||
      (!!gates[j] &&
        (s.level === 8 || !!s.laps) &&
        (!j || s.passages[j - 1] > 0)),
  );
export const lostAbove = (s: State) =>
  s.portalLoss > 12
    ? "仙宫 · " + gates[(s.portalLoss - 12) * 3 - 1][1]
    : gates[s.portalLoss - 1]?.[1];
export function rewardGate(s: State) {
  const j = s.portal - 1,
    first = !s.passages[j],
    amount = 4 + j * 2 + (first ? 12 : 0);
  s.essence += amount;
  s.passages[j]++;
  return gates[j][1] + (first ? " · 首通" : "") + " · 界源 +" + amount;
}
