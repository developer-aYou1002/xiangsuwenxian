import type { State } from "./world.ts";
import { alive } from "./followers.ts";
import { choice, ledger } from "./affection.ts";
export const personal = () => ({ questStep: ledger(), questWins: ledger() });
// 标题、需胜场、限定首领、抉择与回信。每位同行者单独推进已接受的委托。
export const letters = [
  [
    "灰烬里的镖簿",
    6,
    false,
    "最后一页写着父亲的名字，雇主一栏却被烧掉了。",
    "追查旧镖",
    "顺着驿印找到了父亲救下的孩子。我终于知道他为何折返。",
    "重开镖局",
    "旧寨门上又挂起红绫。第一趟镖送的是新屋的梁木。",
  ],
  [
    "石灯下的药苗",
    4,
    false,
    "仅剩一株母苗，山下和关外都缺药。",
    "连夜送药",
    "病人醒了。他把装药的竹筒做成了一盏小灯。",
    "留种育苗",
    "春来石缝里开满白花，再没人要摸黑上山采药。",
  ],
  [
    "断羽寻踪",
    2,
    true,
    "玄将的箭袋里藏着兄长留下的路引。",
    "循路追去",
    "山口第三道箭痕指向北方。兄长留下了新的暗号。",
    "守林等候",
    "秋雁回时，我听见两声短哨，像小时候一样。",
  ],
  [
    "空符换守",
    5,
    false,
    "师父说过，最后一张符落笔时，封山便会结束。",
    "开山迎客",
    "第一位来客提着热茶。师父原来一直守在山的另一边。",
    "传下符术",
    "徒弟画了第一张符。我终于能下山看一次月亮。",
  ],
  [
    "冰下残笺",
    3,
    true,
    "信上写着一条已经沉入湖底的归路。",
    "破冰寻路",
    "旧驿站里还有一盏长明灯，我替它添了新油。",
    "寄往明春",
    "信随浮冰去了下游。开春有人寄来一枝新梅。",
  ],
  [
    "渡口余音",
    7,
    false,
    "老人记得曲子的前半段，后半段只剩桨声。",
    "即兴续曲",
    "渡船载着合奏离岸，我第一次听见河水唱和。",
    "寻旧乐师",
    "老人拿出藏了十年的竹笛。原来他只是等人开口。",
  ],
  [
    "山脚药棚",
    8,
    false,
    "当年的追兵带着伤员回来，手里还有一封掌门的信。",
    "拆信赴约",
    "山门开了。我带着一群山下的学徒回去认药。",
    "留下义诊",
    "追兵留下当了药童，每日清早先去挑两桶水。",
  ],
  [
    "两枚官印",
    3,
    true,
    "两份卷宗笔迹相同，只有印泥的香味不同。",
    "当堂辨伪",
    "我请众人闻了闻印泥。通缉令在堂前被撕成两半。",
    "暗访印坊",
    "老匠人交出铸印的模子，城里从此少了一桩冤案。",
  ],
  [
    "裂盾镇塔",
    4,
    true,
    "旧盾上的裂纹与塔基石缝正好吻合。",
    "熔盾补塔",
    "塔门合拢时没有一丝声响。盾换了个地方继续守着。",
    "支起新梁",
    "石匠们在梁上刻下村人的名字，盾就挂在梁下。",
  ],
  [
    "竹海药题",
    9,
    false,
    "逆风点香可驱瘴，顺风却会引来一群金蛾。",
    "逆风开道",
    "药商的车队穿过竹林，车上坐着久别的师父。",
    "循蛾入林",
    "蛾翅上的粉末正是药引。这道题还有第二种解法。",
  ],
  [
    "无名剑主",
    5,
    true,
    "无名剑在两个孩子面前同时鸣响。",
    "拆铸双剑",
    "双剑隔河相应，两岸的剑童从此结伴练剑。",
    "共立剑台",
    "谁都能来借剑。剑台的借簿上写满了不同的名字。",
  ],
  [
    "九灯还愿",
    10,
    false,
    "第九盏灯迟迟不亮，纸狐衔来一张空白愿签。",
    "写下心愿",
    "愿签化作一只真狐狸，摇着尾巴钻进灯影。",
    "让灯归山",
    "山道次第亮起九点微光。迷路的人都找到了家。",
  ],
] as const;
export function validPersonal(s: State) {
  return s.questStep.every((step, i) => {
    const n = s.questWins[i],
      goal = letters[i][1];
    return step === 0
      ? !n
      : step <= 3 && s.bond[i] >= 2 && n <= goal && (step === 1 || n === goal);
  });
}
export function accompany(s: State, chief: boolean) {
  for (const id of s.team) {
    const i = id - 1;
    if (s.questStep[i] !== 1 || !alive(s, id)) continue;
    const [, goal, boss] = letters[i];
    if ((chief || !boss) && s.questWins[i] < goal) s.questWins[i]++;
  }
}
export function resolveLetter(s: State, i: number, cmd: string) {
  if (!Number.isInteger(i) || !(s.bond[i] >= 2)) return false;
  if (cmd === "accept" && !s.questStep[i]) {
    s.questStep[i] = 1;
    return true;
  }
  if (s.questStep[i] !== 1 || s.questWins[i] !== letters[i][1]) return false;
  if (cmd === "pursue") {
    s.questStep[i] = 2;
    s.ore += 12;
  } else if (cmd === "stay") {
    s.questStep[i] = 3;
    s.dust += 10;
  } else return false;
  return true;
}
export function letterPage(s: State, i: number) {
  const [title, n, boss, scene, a, reply, b, other] = letters[i],
    step = s.questStep[i];
  const action = !step
    ? choice(
        i,
        "accept",
        s.bond[i] >= 2 ? "接下委托" : "好感二级开启",
        s.bond[i] >= 2,
      )
    : s.questWins[i] < n
      ? "<p>" +
        (s.team.includes(i + 1) ? "同行中" : "请先上阵") +
        " · " +
        s.questWins[i] +
        "/" +
        n +
        "</p>"
      : step === 1
        ? `<p>${scene}</p><p>二选一，决定后保留结局。</p><div class="actions">${choice(i, "pursue", a + " · 玄铁 +12")}${choice(i, "stay", b + " · 灵砂 +10")}</div>`
        : `<p>${scene}</p><b>已完成 · ${step === 2 ? a : b}</b><p>「${step === 2 ? reply : other}」</p>`;
  return `<article><b>个人委托 · ${title}</b><p>上阵且存活，${boss ? "击败首领" : "赢得战斗"} ${n} 次。</p>${action}</article>`;
}
