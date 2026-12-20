import type { State } from "./world.ts";
import { breeds, roll } from "./beasts.ts";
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
  s.dam = s.sire = s.hatchAt = 0;
  return true;
}
export function control(key: string, i: number, label: string, ok = true) {
  return `<button data-do="extra" data-key="${key}" data-i="${i}" ${ok ? "" : "disabled"}>${label}</button>`;
}
export function nurseryPage(s: State, key: string, i: number) {
  if (key === "stablePair") breed(s, i);
  if (key === "stableBirth") deliver(s);
  const wait = Math.ceil((s.hatchAt - s.elapsedTicks) / 10);
  return `<h2>灵兽山庄</h2><button data-do="extra" data-section="beasts" data-key="beasts">返回灵兽苑</button>
 <p>随行 · ${breeds[s.spirit - 1] ?? "未选择"}　药草 ${s.herbs} · 铜钱 ${s.gold}${s.paused ? " · 已暂停" : ""}</p>
 <article><b>育灵池 · 累计 ${s.litters} 胎</b>
 <p>选随行灵兽和另一只已契约灵兽，花 8 草、180 铜繁育 60 秒。幼兽与随行亲本同种，资质为双亲平均向下取整再加 0～10，上限 100。同种合并保留较高资质并提升一重血脉。双亲保留，离线可培育。</p>
 ${s.hatchAt ? `<p>${breeds[s.dam - 1]} × ${breeds[s.sire - 1]}</p>` + control("stableBirth", 0, wait > 0 ? "还需 " + wait + " 秒" : "迎接幼兽", wait <= 0) : !s.spirit || s.aptitude.filter(Boolean).length < 2 ? "先契约两种灵兽并选一只随行。" : '<div class="actions">' + breeds.map((name, k) => (s.aptitude[k] && k !== s.spirit - 1 ? control("stablePair", k, "配对 · " + name + " " + s.aptitude[k], canPair(s, k)) : "")).join("") + "</div>"}
 ${s.litters ? `<p>最近出生 · ${breeds[s.offspring - 1]}　资质 ${s.birthGrade} · 血脉 ${s.blood[s.offspring - 1]}</p>` : ""}</article>`;
}
