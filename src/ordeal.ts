import type { State } from "./world.ts";
import { rank, need, gate } from "./realms.ts";
import { support, crystals } from "./rites.ts";
const fight = () => ({
  trial: 0,
  beat: 0,
  vital: 0,
  capacity: 0,
  power: 0,
  shadow: 0,
  shadowMax: 0,
  blow: 0,
  counter: false,
});
export const ordeal = () => ({ ...fight(), resolve: 0, victories: 0 });
export function validOrdeal(s: State) {
  if (s.resolve > 10) return false;
  if (!s.trial)
    return Object.entries(fight()).every(
      ([k, v]) => s[k as keyof ReturnType<typeof fight>] === v,
    );
  return (
    ((s.trial === 1 && s.shadow > 0 && s.beat < 100) ||
      (s.trial === 2 && !s.shadow && s.beat < 60)) &&
    (!s.counter || ready(s)) &&
    s.level >= 5 &&
    s.xp >= need(s) &&
    s.unlocked >= gate(s) &&
    s.jade >= crystals(s) &&
    s.vital > 0 &&
    s.vital <= s.capacity &&
    s.power > 0 &&
    s.blow > 0 &&
    s.shadow <= s.shadowMax
  );
}
export const pressure = (s: State) => ({
  life: s.rank * 20,
  damage: s.rank * 15,
});
export function begin(
  s: State,
  hero: { atk: number; hp: number; def: number },
) {
  const bonus = support(s),
    n = rank(s) - 5;
  s.trial = 1;
  s.vital = s.capacity = Math.floor(
    (hero.hp * (100 + bonus.life + s.resolve * 15)) / 100,
  );
  s.power = Math.floor(
    (hero.atk * (100 + bonus.attack + s.resolve * 15)) / 100,
  );
  const scale = pressure(s);
  s.shadow = s.shadowMax = Math.ceil(
    ((420 + n * 145) * (100 + scale.life)) / 100,
  );
  s.blow = Math.ceil(
    (Math.max(20, 58 + n * 7 - Math.floor(hero.def * 0.65)) *
      (100 + scale.damage)) /
      100,
  );
  return true;
}
export const ready = (s: State) =>
  s.trial === 2 ? s.beat % 20 >= 8 : s.beat % 30 >= 20;
export function parry(s: State) {
  if (s.paused || !s.trial || s.counter || !ready(s)) return false;
  s.counter = true;
  return true;
}
function end(s: State, win: boolean) {
  Object.assign(s, fight());
  if (win) {
    s.victories++;
    s.resolve = 0;
  } else s.resolve = Math.min(10, s.resolve + 1);
  return win;
}
export function resolveTrial(s: State) {
  s.beat++;
  if (s.trial === 2) {
    if (s.beat % 20) return false;
    const bolt = Math.floor(s.beat / 20);
    s.vital -= Math.ceil(s.blow * (1 + bolt * 0.3) * (s.counter ? 0.15 : 0.6));
    s.counter = false;
    if (s.vital <= 0) return end(s, false);
    return bolt === 3 ? end(s, true) : false;
  }
  if (s.beat % 10) return false;
  s.shadow -= s.power * (s.counter ? 2 : 1);
  if (s.shadow <= 0) {
    s.shadow = s.beat = 0;
    s.trial = 2;
    s.counter = false;
    s.vital = Math.min(s.capacity, s.vital + Math.ceil(s.capacity * 0.35));
    return false;
  }
  s.vital -= s.counter ? 0 : s.blow * (s.beat % 30 === 0 ? 2 : 1);
  s.counter = false;
  if (s.vital <= 0 || s.beat >= 100) return end(s, false);
  return false;
}
