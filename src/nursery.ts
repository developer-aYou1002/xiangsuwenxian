import { inheritColor, tune, variantLabels, chance } from "./variants.ts";
import { canFly, canRide, ride, wardRate } from "./riding.ts";
import { transformed, unionLabel } from "./unison.ts";
import { roll } from "./beastRoll.ts";
import type { State } from "./world.ts";
import { breeds, transmit, talents, talent, fieldTalent } from "./beasts.ts";
export const nursery = () => ({
  dam: 0,
  sire: 0,
  hatchAt: 0,
  litters: 0,
  offspring: 0,
  birthGrade: 0,
  parentage: Array<number>(8).fill(0),
});
export function validNursery(s: State) {
  const owned = (id: number) => id > 0 && id <= 8 && !!s.aptitude[id - 1];
  return (
    (s.hatchAt
      ? owned(s.dam) &&
        owned(s.sire) &&
        s.dam !== s.sire &&
        s.hatchAt <= s.elapsedTicks + 600
      : !s.dam && !s.sire) &&
    (s.litters
      ? owned(s.offspring) &&
        s.birthGrade >= 50 &&
        s.birthGrade <= s.aptitude[s.offspring - 1] &&
        !!s.parentage[s.offspring - 1]
      : !s.offspring && !s.birthGrade) &&
    s.parentage.every(
      (v, i) =>
        !v || (!!s.litters && !!s.aptitude[i] && owned(v) && v !== i + 1),
    )
  );
}
function canPair(s: State, i: number) {
  return (
    Number.isInteger(i) &&
    !!s.spirit &&
    i !== s.spirit - 1 &&
    !!s.aptitude[i] &&
    !s.hatchAt &&
    s.herbs >= 8 &&
    s.gold >= 180
  );
}
export function breed(s: State, i: number) {
  if (!canPair(s, i)) return false;
  s.dam = s.spirit;
  s.sire = i + 1;
  s.herbs -= 8;
  s.gold -= 180;
  s.hatchAt = s.elapsedTicks + 600;
  return true;
}
export function deliver(s: State) {
  if (!s.hatchAt || s.hatchAt > s.elapsedTicks) return false;
  const i = s.dam - 1;
  s.offspring = s.dam;
  s.litters++;
  s.parentage[i] = s.sire;
  s.birthGrade = Math.min(
    100,
    Math.floor((s.aptitude[i] + s.aptitude[s.sire - 1]) / 2) + roll(s, 11),
  );
  s.aptitude[i] = Math.max(s.aptitude[i], s.birthGrade);
  s.blood[i] = Math.min(6, s.blood[i] + 1);
  inheritColor(s, i, s.sire - 1);
  s.dam = s.sire = s.hatchAt = 0;
  return true;
}
export function control(key: string, i: number, label: string, ok = true) {
  return `<button data-do="extra" data-key="${key}" data-i="${i}" ${ok ? "" : "disabled"}>${label}</button>`;
}
export function nurseryPage(s: State, key: string, i: number) {
  if (key === "stablePair") breed(s, i);
  if (key === "stableBirth") deliver(s);
  if (key === "stableTune") tune(s, i);
  if (key === "stablePass") transmit(s);
  if (key === "stableRide") ride(s, i);
  if (key === "stableAuto" && transformed(s)) s.autoUnite = !s.autoUnite;
  const pet = s.spirit - 1;
  const donor = s.parentage[pet] - 1,
    echo = s.echoBlood[pet] - 1;
  const wait = Math.ceil((s.hatchAt - s.elapsedTicks) / 10);
  return `<h2>灵兽山庄</h2><button data-do="extra" data-section="beasts" data-key="beasts">返回灵兽苑</button>
 <p>随行 · ${breeds[s.spirit - 1] ?? "未选择"}　药草 ${s.herbs} · 铜钱 ${s.gold}${s.paused ? " · 已暂停" : ""}</p>
 <article><b>身法 · ${s.travelForm === 1 ? "灵麟骑乘" : s.travelForm === 2 ? "御剑" : "步行"}</b><p>随行灵兽首次进化后可化为灵麟。常规战斗中骑乘${canRide(s) ? "减伤 " + wardRate(s) + "%" : "可减伤"}，随行天赋继续生效。炼气后可改为御剑，主角每三击追加攻击力 45% 的飞剑伤害，轮回后保留。</p>
 <div class="actions">${control("stableRide", 0, "步行", !!s.travelForm)}${control("stableRide", 1, "骑乘", canRide(s) && s.travelForm !== 1)}${control("stableRide", 2, canFly(s) ? "御剑" : "炼气后御剑", canFly(s) && s.travelForm !== 2)}</div></article>
 ${
   donor >= 0
     ? `<article><b>传承 · ${echo >= 0 ? breeds[echo] + " · " + talents[echo] + " +" + fieldTalent(s, echo) : "尚未传承"}</b>
 <p>最近配对 · ${breeds[donor]} · ${talents[donor]} +${Math.ceil(talent(s, donor) / 2)}。副天赋按另一亲本当前天赋的半值向上取整，不递归。新传承会替换原副天赋。持有玄铁 ${s.ore}。</p>
 ${control("stablePass", 0, echo === donor ? "已传承" : "传承副天赋 · 6 铁", echo !== donor && s.ore >= 6)}</article>`
     : ""
 }
 <article><b>${transformed(s) ? unionLabel(s) : "合体 · 随行灵兽化形后开放"} · 已发动 ${s.unionsCast} 次</b>
 <p>主战场点击合体，持续 8 秒，发动起冷却 30 秒。每击额外造成攻击力 25% 加灵兽战力的伤害，回复等同战力的气血。期间无法换兽。自动模式在首领战或半血以下出手时发动。</p>
 ${control("stableAuto", 0, s.autoUnite ? "自动合体 ✓" : "开启自动合体", transformed(s))}</article>
 <article><b>育灵池 · 累计 ${s.litters} 胎</b>
 <p>选随行灵兽和另一只已契约灵兽，花 8 草、180 铜繁育 60 秒。幼兽与随行亲本同种，资质为双亲平均向下取整再加 0～10，上限 100。同种合并保留较高资质并提升一重血脉。双亲保留，离线可培育。出生后可传承另一亲本的天赋。变异基础 10%，每位变异亲本再加 25%，同种连续四次未变异后下胎必变。</p>
 ${s.hatchAt ? `<p>${breeds[s.dam - 1]} × ${breeds[s.sire - 1]}</p>` + control("stableBirth", 0, wait > 0 ? "还需 " + wait + " 秒" : "迎接幼兽", wait <= 0) : !s.spirit || s.aptitude.filter(Boolean).length < 2 ? "先契约两种灵兽并选一只随行。" : '<div class="actions">' + breeds.map((name, k) => (s.aptitude[k] && k !== s.spirit - 1 ? control("stablePair", k, "配对 · " + name + " " + s.aptitude[k] + " · 变异 " + chance(s, pet, k) + "%", canPair(s, k)) : "")).join("") + "</div>"}
 ${s.litters ? `<p>最近出生 · ${breeds[s.offspring - 1]}　资质 ${s.birthGrade}${s.bornRare ? " · 新生变异" : ""} · 血脉 ${s.blood[s.offspring - 1]}</p>` : ""}</article>
 ${
   s.mutation[pet]
     ? `<article><b>异色 · ${variantLabels[s.variantKind[pet]]}</b><p>每次定向培育 12 灵砂 · 持有 ${s.dust}。保留已有异色，未定色的变异幼兽优先继承另一亲本的异色。</p>${variantLabels
         .slice(1)
         .map((v, k) =>
           control(
             "stableTune",
             k + 1,
             v,
             s.dust >= 12 && s.variantKind[pet] !== k + 1,
           ),
         )
         .join("")}</article>`
     : ""
 }`;
}
