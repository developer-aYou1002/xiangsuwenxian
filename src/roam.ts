import { openLand } from "./atlas.ts";
import type { State } from "./world.ts";
export const roam = () => ({ landing: 0, depart: 0, arrive: 0 });
export const signs = [
  "兽潮妖王",
  "灵气复苏",
  "异宝现世",
  "古代遗迹",
  "魔道入侵",
  "云市拍卖",
  "山野丰收",
  "天降陨石",
  "宗门求援",
  "游商集会",
];
export const season = (s: State) => 1 + Math.floor(s.elapsedTicks / 900);
export const sign = (s: State, j: number) => (season(s) - 1 + j) % 10;
export const remaining = (s: State) => 900 - (s.elapsedTicks % 900);
export const flying = (s: State) => s.arrive > s.elapsedTicks;
export const duration = (a: number, b: number) => 20 + Math.abs(b - a) * 10;
export const validRoam = (s: State) =>
  openLand(s, s.landing) &&
  openLand(s, s.depart) &&
  (!s.arrive
    ? s.depart === s.landing
    : s.landing !== s.depart &&
      s.arrive <= s.elapsedTicks + duration(s.depart, s.landing));
export function fly(s: State, j: number) {
  if (!openLand(s, j) || flying(s) || s.landing === j) return false;
  s.depart = s.landing;
  s.landing = j;
  s.arrive = s.elapsedTicks + duration(s.depart, j);
  return true;
}
export const here = (s: State, j: number) =>
  openLand(s, j) && !flying(s) && s.landing === j;
export function action(
  s: State,
  j: number,
  key: string,
  label: string,
  on = true,
) {
  return `<button data-do="extra" data-key="lifeRoam${j}-${key}" data-i="${season(s)}" ${on ? "" : "disabled"}>${label}</button>`;
}
