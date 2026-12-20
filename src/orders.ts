import { hasDark } from "./umbral.ts";
import { charged } from "./pressure.ts";
import type { State } from "./world.ts";
import { effect } from "./infusion.ts";
export const orders = () => ({
  customCast: false,
  conditions: [1, 2, 3, 4, 5, 0],
  actions: [1, 2, 0, 0, 0, 0],
  enabled: [1, 1, 1, 1, 1, 1],
  thresholds: [4, 1, 3, 1, 2, 1],
});
const triggers = [
  "随时",
  "气血不高于",
  "首领蓄力",
  "敌数至少",
  "敌人冻结",
  "首领血量不高于",
  "敌人附着元素",
  "内力至少",
  "首领出现",
];
const skills = ["裂空斩", "回元诀", "镇魔印"];
const rows = ["conditions", "actions", "enabled", "thresholds"] as const;
const adjustable = [1, 3, 5, 7];
export const validOrders = (s: State) =>
  s.conditions.every(
    (n, i) =>
      !!triggers[n] &&
      !!skills[s.actions[i]] &&
      s.enabled[i] <= 1 &&
      s.thresholds[i] >= 1 &&
      s.thresholds[i] <= (n === 3 ? 8 : 10),
  );
export function decide(s: State, max: number, limit: number) {
  const boss = s.wave === 3;
  for (let i = 0; i < s.conditions.length; i++) {
    const skill = s.actions[i],
      n = s.thresholds[i];
    if (
      !s.enabled[i] ||
      (skill === 1 && hasDark(s, 4)) ||
      s.heroCD[skill] ||
      (skill === 2 && s.sealNext)
    )
      continue;
    const ok = [
      true,
      s.hp * 10 <= n * max,
      boss &&
        (charged(s) || s.casting || s.round % 4 === 2 || s.round % 4 === 3),
      Number(!!s.enemy) + Number(!!s.twin) + s.flank.filter(Boolean).length >=
        n,
      effect(s) === 2 || (s.path === 7 && s.charges > 0 && s.charges % 3 === 0),
      boss && s.enemy * 10 <= limit * n,
      !!s.coat && s.coatUntil > s.elapsedTicks,
      s.inner >= 10 * n,
      boss,
    ];
    if (ok[s.conditions[i]]) return skill;
  }
  return -1;
}
export function editOrder(s: State, key: string, i: number) {
  if (!Number.isInteger(i) || i < 0 || i >= 6) return;
  if (key === "studyToggle") {
    s.customCast = !s.customCast;
    if (s.customCast) s.autoCast = true;
  }
  if (key === "studyWhen") {
    s.conditions[i] = (s.conditions[i] + 1) % triggers.length;
    s.thresholds[i] = 1;
  }
  if (key === "studyValue")
    s.thresholds[i] = (s.thresholds[i] % (s.conditions[i] === 3 ? 8 : 10)) + 1;
  if (key === "studyWhat") s.actions[i] = (s.actions[i] + 1) % 3;
  if (key === "studyOn") s.enabled[i] = 1 - s.enabled[i];
  if (key === "studyUp" && i)
    for (const k of rows) [s[k][i - 1], s[k][i]] = [s[k][i], s[k][i - 1]];
}
export function orderPage(s: State, key: string, i: number) {
  editOrder(s, key, i);
  const button = (k: string, j: number, n: string) =>
    `<button data-do="extra" data-key="study${k}" data-i="${j}">${n}</button>`;
  return (
    `<p>主角按从上到下首条可用规则施法。点击切换条件、阈值和招式。手动指令优先。自动施法总开关 · ${s.autoCast ? "开" : "关"}</p>
<div class="actions">${button("Toggle", 0, s.customCast ? "改用默认策略" : "启用自定义")}<button data-do="extra" data-key="tactics" data-section="tactics">道友与丹药</button></div>` +
    s.conditions
      .map(
        (n, j) =>
          `<article><b>${j + 1} · ${s.enabled[j] ? "启用" : "停用"}</b><div class="actions">${button("When", j, triggers[n])}${adjustable.includes(n) ? button("Value", j, n === 3 ? s.thresholds[j] + " 名" : s.thresholds[j] * 10 + "%") : ""}${button("What", j, "→ " + skills[s.actions[j]])}</div><div class="actions">${button("On", j, s.enabled[j] ? "停用" : "启用")}${j ? button("Up", j, "上移") : ""}</div></article>`,
      )
      .join("")
  );
}
