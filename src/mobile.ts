import { allyStats, health, professions } from "./followers.ts";
import { fieldForce } from "./casualties.ts";
import type { State } from "./world.ts";
export function battleReadout(s: State, max: number) {
  const meter = (label: string, value: number, limit: number) =>
    `<div><span>${label}</span><b>${value} / ${limit}</b><progress max="${limit}" value="${value}"></progress></div>`;
  if (s.venture)
    return (
      meter("防线", s.fort, s.fortMax) +
      `<p>攻击 ${fieldForce(s)}　护甲 ${s.armor}</p>`
    );
  return (
    meter("气血", s.hp, max) +
    meter("内力", s.inner, 100) +
    (s.trial
      ? ""
      : s.team
          .filter(Boolean)
          .map((id) =>
            meter(
              professions[id - 1],
              health(s, id - 1),
              allyStats(s, id - 1).hp,
            ),
          )
          .join(""))
  );
}
import { forecast } from "./battlefield.ts";
import { marked } from "./commands.ts";
import { unitRole } from "./rivals.ts";
export function quickStatus(s: State, max: number) {
  if (s.trial) return "渡劫 · 气血 " + s.vital + "/" + s.capacity;
  if (s.venture) return "防线 " + s.fort + "/" + s.fortMax;
  const i = marked(s);
  const enemy =
    i >= 0
      ? unitRole(s, i) + " " + s.flank[i]
      : s.twin && (s.focusTwin || !s.enemy)
        ? "副首领 " + s.twin
        : "主敌 " + s.enemy;
  return [
    "气血 " + s.hp + "/" + max,
    enemy,
    forecast(s),
    s.sealNext ? "已封招" : "",
  ]
    .filter(Boolean)
    .join(" · ");
}
export const bindings: Record<string, string> = {
  KeyN: "directory",
  KeyG: "guide",
  KeyP: "pause",
  KeyF: "fullscreen",
  Digit1: "cast0",
  Digit2: "cast1",
  Digit3: "cast2",
};
export function enableKeys() {
  document.addEventListener("keydown", (e) => {
    if (
      e.repeat ||
      e.defaultPrevented ||
      e.altKey ||
      e.ctrlKey ||
      e.metaKey ||
      e.shiftKey ||
      document.querySelector("dialog[open]") ||
      (e.target as HTMLElement)?.closest?.(
        "input,textarea,select,[contenteditable]",
      )
    )
      return;
    const id = bindings[e.code];
    if (!id) return;
    const b = document.getElementById(id);
    if (!b || !b.getClientRects().length) return;
    e.preventDefault();
    b.click();
  });
}
