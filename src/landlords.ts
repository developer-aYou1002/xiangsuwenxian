import type { State } from "./world.ts";
import type Phaser from "phaser";
export const lords = [
  ["翠篁熊", "竹壁", "生成 5% 护盾，破盾可用火修。"],
  ["霞尾狐", "惑心", "消去 20 内力，趁早施展绝技。"],
  ["黑风王", "断岳", "反击增伤 45%，护盾可抵挡。"],
  ["万刃魁", "剑雨", "追加自身攻击的 35%，提高队伍减伤。"],
  ["渡魂使", "汲魂", "回复 5% 气血，毒和禁疗可阻止。"],
  ["赤旗将", "列阵", "每名存活护卫增伤 30%，优先清场。"],
  ["霜翎枭", "寒潮", "主角下次挥击延后至多 0.6 秒。"],
  ["熔岩魔", "地裂", "气血越低冲击越强，最多增伤 80%。"],
  ["沧海蛟", "回澜", "消去 30 内力并生成 7% 护盾。"],
  ["天枢帝", "星陨", "追加攻击的 55%，再生 4% 护盾。"],
] as const;
export function foretold(s: State) {
  return (
    !!s.region &&
    s.wave === 3 &&
    !!s.enemy &&
    !s.interrupted &&
    !s.casting &&
    (s.round + Number(s.phase < 7)) % 4 === 1
  );
}
export function lordHit(
  s: State,
  hit: number,
  enemy: { hp: number; atk: number },
) {
  if (!foretold(s)) return hit;
  const shield = (fraction: number) =>
    (s.ward = Math.max(s.ward, Math.ceil((enemy.hp * fraction) / 100)));
  switch (s.region) {
    case 1:
      shield(5);
      break;
    case 2:
      s.inner = Math.max(0, s.inner - 20);
      break;
    case 3:
      return Math.ceil((hit * 145) / 100);
    case 4:
      return hit + Math.ceil((enemy.atk * 35) / 100);
    case 5:
      if (!s.blockHeal && !s.poison && s.path !== 5)
        s.enemy = Math.min(enemy.hp, s.enemy + Math.ceil(enemy.hp * 0.05));
      break;
    case 6:
      return Math.ceil(hit * (1 + 0.3 * s.flank.filter(Boolean).length));
    case 7:
      s.swing = Math.min(13, s.swing + 6);
      break;
    case 8:
      return Math.ceil(hit * (1 + 0.8 * (1 - s.enemy / enemy.hp)));
    case 9:
      shield(7);
      s.inner = Math.max(0, s.inner - 30);
      break;
    case 10:
      shield(4);
      return hit + Math.ceil((enemy.atk * 55) / 100);
  }
  return hit;
}
export function localAttack(
  g: Phaser.GameObjects.Graphics,
  s: State,
  x: number,
  target: number,
  u: number,
) {
  const c = [
    0x89ff68, 0xffa9da, 0xff953c, 0x85dfff, 0x86ffba, 0xffcf63, 0xa6ebff,
    0xff7222, 0x36e9ff, 0xffe880,
  ][s.region - 1];
  const special = foretold(s);
  for (let i = special ? -2 : 0; i <= (special ? 2 : 0); i++) {
    const px = x + (target - x + i * 15) * u,
      py = 198 + 14 * i - Math.sin(u * Math.PI) * (28 + 13 * i);
    g.lineStyle(special ? 6 : 4, c, 0.85).lineBetween(
      px,
      py,
      px + 32,
      py - 3 * i,
    );
    if ([3, 4, 6, 10].includes(s.region))
      g.fillStyle(0xfff7dd).fillTriangle(
        px - 14,
        py,
        px + 17,
        py - 6,
        px + 17,
        py + 6,
      );
    else
      g.fillStyle(c, 0.9)
        .fillCircle(px, py, 8)
        .fillStyle(0xffffff)
        .fillRect(px - 4, py - 4, 6, 6);
  }
  if (special)
    g.lineStyle(4, c, 0.85).strokeEllipse(target, 268, 168 - 80 * u, 26);
}
