import type { State } from "./world.ts";
import { membersOnField, moveRow } from "./formation.ts";
import { health, allyStats, alive } from "./followers.ts";
import { issue, marked } from "./commands.ts";
import { elite, raid } from "./rivals.ts";
import { charged } from "./pressure.ts";
import { field } from "./battlefield.ts";
export const policy = () => ({
  directives: [0, 0, 0, 0, 0],
  safety: 5,
  soloChallenge: false,
});
export const validPolicy = (s: State) =>
  s.directives.every((v) => v <= 1) && [3, 5, 7].includes(s.safety);
export const plans = [
  "开场高防前置",
  "优先敌方支援",
  "残血撤退或保护",
  "重招或雷区打断",
  "切后时嘲讽",
];
export function marshal(
  s: State,
  hero: { hp: number; def: number },
  foe: number,
) {
  const [deploy, aim, rescue, cut, taunt] = s.directives;
  const ids = membersOnField(s).filter((id) => !id || alive(s, id));
  const defense = (id: number) => (id ? allyStats(s, id - 1).def : hero.def);
  const tank = ids.reduce((a, b) => (defense(b) > defense(a) ? b : a));
  if (s.phase === 1 && deploy && !s.front[tank]) moveRow(s, tank);
  if (s.phase !== 14) return;
  if (aim && !s.holdMain && elite(s) && marked(s) < 0) {
    const i = s.flank.findIndex(
      (v, i) =>
        v &&
        (i === 1 || (i === 0 && s.path !== 5 && !s.blockHeal && !s.poison)),
    );
    if (i >= 0) issue(s, "aim", i + 1);
  }
  if (
    cut &&
    (charged(s) ||
      s.casting ||
      (s.wave === 3 && foe === 7 && s.round % 4 === 3) ||
      field(s)?.kind === 0)
  )
    issue(s, "cut", 0);
  if (s.orderCD) return;
  if (rescue) {
    const ratio = (id: number) =>
      id ? health(s, id - 1) / allyStats(s, id - 1).hp : s.hp / hero.hp;
    const weak = ids.reduce((a, b) => (ratio(b) < ratio(a) ? b : a));
    if (ratio(weak) * 10 <= s.safety) {
      if (ids.length === 1 || !issue(s, "fallBack", weak))
        issue(s, "coverUnit", weak);
      return;
    }
  }
  if (taunt && (raid(s) || [2, 6].includes(foe)) && ids.length > 1) {
    const front = ids.filter((id) => s.front[id]);
    if (front.length)
      issue(
        s,
        "taunt",
        front.reduce((a, b) => (defense(b) > defense(a) ? b : a)),
      );
  }
}
