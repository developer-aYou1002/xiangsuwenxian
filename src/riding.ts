import type { State } from "./world.ts";
import { beastPower } from "./beasts.ts";
export const riding = () => ({ travelForm: 0 });
export const canRide = (s: State) =>
  !!s.spirit && s.evolution[s.spirit - 1] >= 1;
export const canFly = (s: State) => s.level >= 3 || s.laps > 0;
export const swordHit = (s: State, atk: number) =>
  s.travelForm === 2 && s.turn % 3 === 0 ? Math.ceil(atk * 0.45) : 0;
export const validRiding = (s: State) =>
  !s.travelForm ||
  (s.travelForm === 2 && canFly(s)) ||
  (s.travelForm === 1 && canRide(s));
export function ride(s: State, form: number) {
  if (form !== 0 && !(form === 2 && canFly(s)) && (form !== 1 || !canRide(s)))
    return false;
  s.travelForm = form;
  return true;
}
export function follow(s: State, i: number) {
  if (s.uniteTicks || !Number.isInteger(i) || !s.aptitude[i]) return false;
  s.spirit = s.spirit === i + 1 ? 0 : i + 1;
  if (!validRiding(s)) s.travelForm = 0;
  return true;
}
export const wardRate = (s: State) =>
  canRide(s) ? 5 + Math.floor(beastPower(s, s.spirit - 1) / 5) : 0;
export function saddle(s: State, incoming: number) {
  return s.travelForm === 1
    ? incoming - Math.floor((incoming * wardRate(s)) / 100)
    : incoming;
}
