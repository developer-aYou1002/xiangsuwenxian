import { monster, type State } from "./world.ts";
export const elements = () => ({ element: 0 });
export const validElements = (s: State) => s.element <= 5;
export const phases = ["无相", "金", "木", "土", "水", "火"];
export const enemyElement = (s: State) => [2, 3, 5, 2, 3, 5, 1, 4][monster(s)];
export function relation(a: number, b: number) {
  if (!a || !b) return 0;
  return (a % 5) + 1 === b ? 1 : (b % 5) + 1 === a ? -1 : 0;
}
export function attune(s: State, amount: number, incoming = false) {
  const r = relation(s.element, enemyElement(s)) * (incoming ? -1 : 1);
  return Math.round(amount * (r > 0 ? 1.25 : r < 0 ? 0.8 : 1));
}
export function elementNote(s: State) {
  return (
    "敌" +
    phases[enemyElement(s)] +
    " · " +
    phases[s.element] +
    ["受克", "持平", "克敌"][1 + relation(s.element, enemyElement(s))]
  );
}
