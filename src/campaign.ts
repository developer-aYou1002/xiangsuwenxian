import { truce } from "./envoys.ts";
import { aid } from "./pact.ts";
import type { State } from "./world.ts";
import { guildButton as button } from "./guild.ts";
import { army } from "./regiment.ts";
import { origin, towns, fiefs, take, govern } from "./fiefs.ts";
export const campaign = () => ({
  marchOn: 0,
  gateHP: 0,
  morale: 0,
  roundsLeft: 0,
  lastTarget: 0,
  lastOutcome: 0,
  warWins: 0,
  warLosses: 0,
  counterAt: Array<number>(6).fill(0),
  counterResult: Array<number>(6).fill(0),
});
const strength = (i: number) => 40 + 25 * (i - 2) + 5 * origin[i];
const price = (i: number) => 80 * origin[i];
export function validCampaign(s: State) {
  const i = s.marchOn;
  return (
    (i
      ? i >= 2 &&
        i < 6 &&
        s.lords[i] === origin[i] &&
        !!army(s).count &&
        s.venture !== 7 &&
        s.gateHP > 0 &&
        s.gateHP <= strength(i) &&
        s.morale > 0 &&
        s.morale <= 100 &&
        s.roundsLeft >= 1 &&
        s.roundsLeft <= 6
      : !s.gateHP && !s.morale && !s.roundsLeft) &&
    (s.lastTarget
      ? s.lastTarget >= 2 &&
        s.lastTarget < 6 &&
        s.lastOutcome >= 1 &&
        s.lastOutcome <= 3
      : !s.lastOutcome) &&
    s.warWins >= s.lords.slice(2).filter((v) => !v).length &&
    (!!s.hall || (!i && !s.lastTarget && !s.warWins && !s.warLosses)) &&
    s.counterAt.every((t, j) =>
      t
        ? j >= 2 &&
          !s.lords[j] &&
          t <= s.elapsedTicks + 1200 &&
          !s.counterResult[j]
        : s.counterResult[j] <= 3 &&
          ((!s.counterResult[j] && (j < 2 || !!s.lords[j])) ||
            (j >= 2 &&
              s.counterResult[j] > 0 &&
              (s.counterResult[j] !== 2 ? !s.lords[j] : !!s.lords[j]))),
    )
  );
}
const pressure = (i: number) => 12 + origin[i] * 6;
export function defense(s: State, i: number) {
  const a = army(s);
  return aid(s)[1] + 8 * s.walls[i] + 4 * s.rampart + 3 * a.count + a.armor;
}
export function retaliate(s: State, now = s.elapsedTicks) {
  s.counterAt.forEach((deadline, i) => {
    if (!deadline || deadline > now) return;
    s.counterAt[i] = 0;
    if (defense(s, i) >= pressure(i)) {
      s.counterResult[i] = 1;
      s.renown += 2;
    } else {
      govern(s, "tax", i);
      s.lords[i] = origin[i];
      s.walls[i] = fiefs().walls[i];
      s.taxStart[i] = 0;
      s.counterResult[i] = 2;
    }
  });
}
const orders = ["突击", "盾阵", "破门"];
const threats = ["敌军修城", "箭雨齐射", "铁闸合拢"];
const intent = (s: State) => (6 - s.roundsLeft + s.marchOn) % 3;
export function forecastOrder(s: State, k: number) {
  const a = army(s),
    match = k === intent(s);
  const specialty = [a.blade, a.shield, a.engineer][k];
  const hit =
    aid(s)[0] +
    4 +
    a.count * 2 +
    Math.floor(a.attack / 3) +
    specialty +
    (match ? 8 : 0);
  const harm = Math.max(
    4,
    14 + origin[s.marchOn] * 6 - a.armor - (match ? 10 : 0) - (k === 1 ? 5 : 0),
  );
  return { hit, harm };
}
function finish(s: State, result: number) {
  const i = s.marchOn;
  s.lastTarget = i;
  s.lastOutcome = result;
  if (result === 1) {
    take(s, i);
    s.warWins++;
    s.renown += origin[i] * 3;
    s.counterAt[i] = s.elapsedTicks + 1200;
    s.counterResult[i] = 0;
  } else s.warLosses++;
  s.marchOn = s.gateHP = s.morale = s.roundsLeft = 0;
}
export function canMarch(s: State, i: number) {
  return (
    Number.isInteger(i) &&
    i >= 2 &&
    i < 6 &&
    !s.marchOn &&
    s.allyHouse !== i - 1 &&
    !truce(s, i - 2) &&
    s.lords[i] === origin[i] &&
    (!s.lords[i - 2] || s.allyHouse === s.lords[i - 2]) &&
    s.venture !== 7 &&
    army(s).count > 0 &&
    s.gold >= price(i)
  );
}
export function campaignAction(s: State, key: string, i: number) {
  if (key === "marchOn" && canMarch(s, i)) {
    s.gold -= price(i);
    s.relations[i - 2] = Math.max(0, s.relations[i - 2] - 2);
    s.marchOn = i;
    s.gateHP = strength(i);
    s.roundsLeft = 6;
    s.morale = 100;
    return true;
  }
  if (!s.marchOn) return false;
  if (key === "withdrawArmy") {
    finish(s, 3);
    return true;
  }
  if (key !== "orderArmy" || ![0, 1, 2].includes(i)) return false;
  const { hit, harm } = forecastOrder(s, i);
  s.gateHP -= hit;
  s.morale -= harm;
  s.roundsLeft--;
  if (s.gateHP <= 0) finish(s, 1);
  else if (s.morale <= 0 || !s.roundsLeft) finish(s, 2);
  return true;
}
export function front(s: State, i: number) {
  if (i < 2) return "";
  if (!s.lords[i])
    return s.counterAt[i]
      ? `<p>反攻倒计时 ${Math.ceil((s.counterAt[i] - s.elapsedTicks) / 10)} 秒 · 守备 ${defense(s, i)} / 需 ${pressure(i)}</p>`
      : s.counterResult[i] === 3
        ? "<p>议和保城</p>"
        : "<p>已守住 · 声望 +2</p>";
  return (
    (s.counterResult[i] === 2 ? "<p>失守 · 已收取到期税</p>" : "") +
    button(
      "marchOn",
      i,
      s.allyHouse === i - 1
        ? "盟友据点"
        : truce(s, i - 2)
          ? "停战中"
          : s.lords[i - 2] && s.allyHouse !== s.lords[i - 2]
            ? "先占" + towns[i - 2]
            : "出征 · " + price(i) + " 铜",
      canMarch(s, i),
    )
  );
}
export function campaignView(s: State) {
  const i = s.marchOn;
  if (!i)
    return `<p>攻城 ${s.warWins} 胜 ${s.warLosses} 败 · ${s.lastTarget ? towns[s.lastTarget] + ["", " 夺城，声望 +" + origin[s.lastTarget] * 3, " 败退", " 撤军"][s.lastOutcome] : "尚未出征"}</p>
 <p>${s.allyHouse ? "盟军破城 +" + aid(s)[0] + "，守备 +" + aid(s)[1] + "。" : ""}空闲弟子沿两路进军，交战消耗军费并降低关系，夺城 120 秒后原主反攻一次。城防每级 8、护山阵每阶 4、留守每人 3，另加兵种护甲。失守收取到期税，守住获得 2 声望。</p>`;
  return `<article class="assault"><h3>${towns[i]} · 余 ${s.roundsLeft} 回合</h3>
 <div class="ramparts" aria-hidden="true"><i></i><i></i><i></i></div>
 <label>我方士气 ${s.morale}<progress max="100" value="${s.morale}"></progress></label>
 <label>城门耐久 ${s.gateHP}<progress max="${strength(i)}" value="${s.gateHP}"></progress></label>
 <p>敌情 · ${threats[intent(s)]}。士气耗尽或回合用尽前破门即胜，同归于尽算胜。锐士擅突击，盾卫擅盾阵，工匠擅破门。攻城期间暂停调兵。</p>
 ${orders
   .map((name, k) => {
     const { hit, harm } = forecastOrder(s, k);
     return button(
       "orderArmy",
       k,
       `${name}${intent(s) === k ? " · 克制" : ""}　破城 ${hit} / 损士气 ${harm}`,
     );
   })
   .join("")}
 ${button("withdrawArmy", 0, "撤军 · 不退军费")}</article>`;
}
