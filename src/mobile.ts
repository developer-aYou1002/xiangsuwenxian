import { allyStats, health, professions } from "./followers.ts";
import type { State } from "./world.ts";
export function battleReadout(s: State, max: number) {
  const meter = (label: string, value: number, limit: number) =>
    `<div><span>${label}</span><b>${value} / ${limit}</b><progress max="${limit}" value="${value}"></progress></div>`;
  if (s.venture)
    return (
      meter("防线", s.fort, s.fortMax) +
      `<p>攻击 ${s.force}　护甲 ${s.armor}</p>`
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
