import type { State } from "./world.ts";
import { ten } from "./atlas.ts";
const tales = [
  [
    "空心竹",
    "竹节里传出三声轻叩，一只竹灵递来两粒种子，只能救活一株。",
    "栽下金笋",
    "种下护村竹",
  ],
  [
    "云中驿",
    "废驿的灯还亮着，柜台上留着一张空白路引。",
    "写下商路",
    "标记伏兵",
  ],
  [
    "寨下暗渠",
    "石闸后的水声忽远忽近，转动绞盘会永远封住另一条水道。",
    "引水淘铁",
    "淹没兵库",
  ],
  [
    "无名剑碑",
    "碑上还空着最后一行。残剑在等一句誓言。",
    "以剑寻珍",
    "以剑止戈",
  ],
  [
    "返魂渡",
    "无桨的小船载来一盏魂灯，灯油只够照亮一岸。",
    "照亮沙洲",
    "照亮阵眼",
  ],
  [
    "旧日鼓声",
    "无人的营地响起战鼓，你能改动最后一道军令。",
    "接应辎重",
    "撤下前锋",
  ],
  ["雪下暖泉", "冰川裂开，泉眼旁浮现一条凿过的旧痕。", "冲开晶脉", "融去冰甲"],
  [
    "火心窑",
    "熔炉尚有余温，风箱的铜柄仅能再拉动一次。",
    "炼出火种",
    "抽尽地焰",
  ],
  [
    "逆潮海眼",
    "一枚海螺可将潮声引向宝库，或让龙宫的浪墙归于平静。",
    "引潮采珠",
    "平息怒涛",
  ],
  [
    "失落星位",
    "天枢空悬，手中最后一颗星子可落在两座星宫之一。",
    "点亮禄星",
    "封印煞星",
  ],
];
export const secrets = () => ({ choices: ten() });
const target = (i: number) => 1 + (i % 3);
const imprint = (i: number) => i % 2 === 1;
export const omen = (s: State, i: number) =>
  s.conquests[i] >= target(i) && (!imprint(i) || s.seals[i] > 0);
export const pending = (s: State, i: number) => !s.choices[i] && omen(s, i);
export const validSecrets = (s: State) =>
  s.choices.every((n, i) => !n || (n <= 2 && omen(s, i)));
export const weaken = (s: State, damage: number) =>
  s.wave === 3 && s.choices[s.region - 1] === 2
    ? Math.ceil(damage * 0.85)
    : damage;
export function decide(s: State, i: number, n: number) {
  if (!pending(s, i) || !Number.isInteger(i) || ![1, 2].includes(n))
    return false;
  s.choices[i] = n;
  if (n === 1) s.goods[i] += 3;
  else s.herbs += 12;
  return true;
}
export function mystery(s: State, i: number) {
  if (!omen(s, i))
    return `<article>奇遇 · 循迹<p>平定此地 ${s.conquests[i]}/${target(i)} 次${imprint(i) ? "，并刻印一次" : ""}。</p></article>`;
  const [name, story, a, b] = tales[i];
  const rewards = [
    a + " · 特产 +3，此后当地首领额外掉 1",
    b + " · 药草 +12，当地首领反击减伤 15%",
  ];
  return `<article>奇遇 · ${name}<p>${story}</p>${s.choices[i] ? "已选择 · " + rewards[s.choices[i] - 1] : "只能选择一次" + rewards.map((text, k) => `<button class="branch" data-do="extra" data-key="secret" data-i="${2 * i + k}">${text}</button>`).join("")}</article>`;
}
