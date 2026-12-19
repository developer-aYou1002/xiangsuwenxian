import type { State } from "./world.ts";
import { openLand, ten } from "./atlas.ts";
import { goods } from "./tribute.ts";
const villagers = [
  [
    "篾匠阿青",
    "渡河的竹筏",
    "竹精缠住了码头，孩子们还等着过河。",
    "竹筏又能载着书声过河了。",
  ],
  [
    "驿卒唐七",
    "迟来的家书",
    "山路被封三日。请替我清出一条邮路。",
    "信已送达，回信里夹了一枝梅。",
  ],
  [
    "卧底秦鸦",
    "夜探风寨",
    "我要找齐腰牌，趁换岗混进内寨。",
    "被押的商队已从后山脱险。",
  ],
  [
    "铸剑师陆岐",
    "百剑归鞘",
    "剑魂不肯入鞘，须有人击退守冢者。",
    "这回炉火终于能熄了。",
  ],
  [
    "摆渡人素衣",
    "无灯之夜",
    "送走两队游魂，我才好把灯挂回船头。",
    "渡口的灯照得见回家的路了。",
  ],
  [
    "老兵石九",
    "归乡冢",
    "替我拾起散落的战旗，带战友回家。",
    "故乡的风，终于又吹过这面旗。",
  ],
  [
    "药师白芷",
    "雪线之上",
    "采药人被困在山腰，先帮我赶走守山者。",
    "药箱满了，人也全回来了。",
  ],
  [
    "炉童赤砂",
    "炉中余烬",
    "火灵堵住了风口，再不清理就要炸炉。",
    "你听，炉里是新剑的声音。",
  ],
  [
    "鲛人泠泠",
    "遗珠曲",
    "我的弦断了，需用几颗明珠定音。",
    "海面月升时，这支曲子为你而奏。",
  ],
  [
    "司辰星官",
    "重校天时",
    "击退天门的守将，带回失落的时辰。",
    "星斗各归其位，人间又逢清晨。",
  ],
];
export const errands = () => ({ quests: ten(), tallies: ten() });
const goal = (i: number) => 1 + (i % 3);
const cost = (i: number) => (i % 3 === 2 ? 3 : 0);
const wave = (i: number) => [3, 1, 2][i % 3];
export function validErrands(s: State) {
  return s.quests.every(
    (q, i) =>
      q <= 2 &&
      s.tallies[i] <= goal(i) &&
      (q ? openLand(s, i) : !s.tallies[i]) &&
      (q !== 2 || s.tallies[i] === goal(i)),
  );
}
export function track(s: State) {
  const i = s.region - 1;
  if (s.quests[i] === 1 && s.wave === wave(i) && s.tallies[i] < goal(i))
    s.tallies[i]++;
}
export const due = (s: State, i: number) =>
  s.quests[i] === 1 && s.tallies[i] === goal(i) && s.goods[i] >= cost(i);
export function talk(s: State, i: number, finish: boolean) {
  if (!openLand(s, i)) return false;
  if (!finish && !s.quests[i]) {
    s.quests[i] = 1;
    return true;
  }
  if (!finish || !due(s, i)) return false;
  s.goods[i] -= cost(i);
  s.gold += (i + 1) * 180;
  s.dust += 10 + i * 2;
  s.quests[i] = 2;
  return true;
}
export function dialogue(s: State, i: number) {
  if (!openLand(s, i)) return "";
  const [who, name, start, end] = villagers[i],
    q = s.quests[i],
    need = cost(i);
  const objective =
    wave(i) === 3 ? "击败当地首领" : "扫清第 " + (wave(i) + 1) + " 波";
  return `<article><b>${who} · ${name}</b><p>「${q === 2 ? end : start}」</p>
 ${
   q === 2
     ? "已完成"
     : `接取后${objective} ${s.tallies[i]}/${goal(i)} 次${need ? "，交付 " + goods[i] + " ×" + need : ""}
 <p>报酬 · ${(i + 1) * 180} 铜、${10 + i * 2} 灵砂</p>
 <button data-do="extra" data-key="${q ? "deliver" : "localAccept"}" data-i="${i}" ${q && !due(s, i) ? "disabled" : ""}>${q ? "交付委托" : "接下委托"}</button>`
 }</article>`;
}
