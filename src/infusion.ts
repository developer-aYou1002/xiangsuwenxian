import type { State } from "./world.ts";
export const infusion = () => ({
  formula: 0,
  coat: 0,
  coatUntil: 0,
  reacted: 0,
  reactAt: 0,
  bursts: 0,
});
export const mixtures = [
  ["水", "雷", "感电", "群伤 +65%"],
  ["水", "冰", "冻结", "封锁下一次反击，首领沿用打断抗性"],
  ["冰", "火", "融化", "主伤 +90%"],
  ["火", "毒", "毒爆", "主伤 +30%，群伤 +50%"],
  ["风", "火", "扩散", "三秒内追加群伤 30%"],
  ["雷", "冰", "碎裂", "三秒内破防，主伤 +25%"],
  ["木", "水", "回春", "三秒内每击恢复 4% 气血"],
  ["土", "火", "熔岩", "三秒内每击追加全体伤害 18%"],
];
export const validInfusion = (s: State) =>
  s.formula <= 8 &&
  (!s.coat || s.coat === s.formula) &&
  s.coatUntil <= s.elapsedTicks + 40 &&
  s.reacted <= 8 &&
  s.reactAt <= s.elapsedTicks;
export const effect = (s: State) =>
  s.elapsedTicks - s.reactAt < 30 ? s.reacted : 0;
export function prime(s: State) {
  if (!s.formula || effect(s)) return;
  s.coat = s.formula;
  s.coatUntil = s.elapsedTicks + 40;
}
export function fuse(s: State, max: number, atk: number) {
  let now = 0;
  if (s.formula && !effect(s)) {
    if (s.coat === s.formula && s.coatUntil > s.elapsedTicks) {
      now = s.reacted = s.formula;
      s.reactAt = s.elapsedTicks;
      s.bursts++;
      s.coat = 0;
      if (now === 2) s.sealNext = true;
    } else prime(s);
  }
  const linger = effect(s);
  if (linger === 7) s.hp = Math.min(max, s.hp + Math.ceil(max * 0.04));
  const hit =
    now === 3 ? 90 : now === 4 ? 30 : linger === 6 ? 25 : linger === 8 ? 18 : 0;
  const area =
    now === 1 ? 65 : now === 4 ? 50 : linger === 5 ? 30 : linger === 8 ? 18 : 0;
  return {
    hit: Math.ceil((atk * hit) / 100),
    area: Math.ceil((atk * area) / 100),
  };
}
export function formulaPage(s: State, i: number) {
  if (Number.isInteger(i) && i >= 0 && i <= 8 && i !== s.formula) {
    s.formula = i;
    s.coat = 0;
  }
  return (
    `<p>全队共享一组灵印。道友或主角先附着首元素，4 秒内主角再出手引爆。反应间隔 3 秒，切换不清除已触发效果。额外伤害按主角攻击计算。</p>
<p>累计触发 ${s.bursts} 次</p>` +
    [["", "", "关闭", ""], ...mixtures]
      .map(
        ([a, b, n, d], k) =>
          `<article><b>${k ? a + " ＋ " + b + " · " : ""}${n}</b><p>${d}</p><button data-do="extra" data-key="studyMix" data-i="${k}" ${s.formula === k ? "disabled" : ""}>${s.formula === k ? "已选" : "选用"}</button></article>`,
      )
      .join("")
  );
}
export function paintReaction(
  s: State,
  g: Phaser.GameObjects.Graphics,
  x: number,
) {
  const k = effect(s),
    age = s.elapsedTicks - s.reactAt;
  if (!k || age > 8) return;
  const color = [
    0, 0x7afcff, 0xabe6ff, 0xffcc66, 0xc084ff, 0xff713a, 0xadabff, 0x75ff9e,
    0xff512c,
  ][k];
  g.lineStyle(3, color, 1 - age / 10).strokeEllipse(
    x,
    210,
    50 + age * 19,
    18 + age * 6,
  );
  for (let j = 0; j < 8; j++) {
    const a = (j * Math.PI) / 4 + age * 0.14;
    g.fillStyle(color, 1 - age / 10).fillRect(
      x + Math.cos(a) * (28 + age * 6),
      170 + Math.sin(a) * 40 - age * 4,
      6,
      6,
    );
  }
}
export function auraName(s: State) {
  if (effect(s)) return mixtures[s.reacted - 1][2] + " · ";
  return s.coat && s.coatUntil > s.elapsedTicks
    ? mixtures[s.coat - 1][0] + "印 · "
    : "";
}
