import type { State } from "./world.ts";
export const creation = () => ({
  recipes: [0, 0, 0],
  design: [0, 0, 0],
  scrolls: [0, 0, 0],
  usingArt: 0,
  invocations: 0,
  lastInvocation: 0,
});
export const pairs = [
  [0, 5],
  [1, 3],
  [2, 4],
];
export const components = [
  ["赤焰", "寒冰", "青木"],
  ["三击", "暴击", "满气"],
  ["破阵", "横扫", "万象"],
];
export const encode = ([a, b, c]: number[]) => 1 + a * 9 + b * 3 + c;
export const decode = (v: number) => [
  Math.floor((v - 1) / 9),
  Math.floor((v - 1) / 3) % 3,
  (v - 1) % 3,
];
export function artName(v: number) {
  return v
    ? decode(v)
        .map((n, i) => components[i][n])
        .join(" · ")
    : "空卷";
}
export function canFuse(s: State, i: number) {
  return (
    !!pairs[i] &&
    !s.recipes[i] &&
    s.ore >= 5 &&
    pairs[i].every((j) => s.manual[j] >= 3)
  );
}
export function validCreation(s: State) {
  const unlocked = (n: number) => !!s.recipes[n];
  return (
    s.recipes.every(
      (v, i) => !v || (v === 1 && pairs[i].every((j) => s.manual[j] >= 3)),
    ) &&
    s.design.every((v) => v <= 2 && (!v || unlocked(v))) &&
    s.scrolls.every((v) => !v || (v <= 27 && decode(v).every(unlocked))) &&
    s.usingArt <= 3 &&
    (!s.usingArt || !!s.scrolls[s.usingArt - 1]) &&
    s.lastInvocation <= s.turn
  );
}
export function compose(s: State, key: string, i: number) {
  if (!Number.isInteger(i) || i < 0) return false;
  if (key === "combine" && canFuse(s, i)) {
    s.ore -= 5;
    s.recipes[i] = 1;
    if (s.recipes.filter(Boolean).length === 1) s.design.fill(i);
    return true;
  }
  if (key === "part" && i < 9 && s.recipes[i % 3]) {
    s.design[Math.floor(i / 3)] = i % 3;
    return true;
  }
  if (i >= 3) return false;
  if (key === "write" && s.design.every((n) => s.recipes[n])) {
    s.scrolls[i] = encode(s.design);
    s.usingArt = i + 1;
    return true;
  }
  if (key === "useArt" && s.scrolls[i]) {
    s.usingArt = s.usingArt === i + 1 ? 0 : i + 1;
    return true;
  }
  return false;
}
export function perform(s: State, critical: boolean, max: number) {
  const out = { hit: 0, area: 0 };
  if (!s.usingArt) return out;
  const [element, trigger, range] = decode(s.scrolls[s.usingArt - 1]);
  if (![s.turn % 3 === 0, critical, s.inner === 0][trigger]) return out;
  s.invocations++;
  s.lastInvocation = s.turn;
  const force = [30, 16, 44][trigger] + s.level * 3;
  if (element === 1) s.sealNext = true;
  if (element === 2) s.hp = Math.min(max, s.hp + Math.ceil(force / 2));
  const value = element === 0 ? Math.floor(force * 1.6) : force;
  out.hit = Math.ceil(value * [1.5, 0.4, 0.9][range]);
  out.area = Math.ceil(value * [0, 1.3, 0.7][range]);
  return out;
}
