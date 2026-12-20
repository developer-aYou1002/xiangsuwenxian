import type { State } from "./world.ts";
import { terrain } from "./atlas.ts";
import { health, allyStats, alive } from "./followers.ts";
import { fullBattle, membersOnField } from "./formation.ts";

export const zones = ["雷区", "火海", "毒雾", "灵泉"];
export const colors = [0x94ccff, 0xff734c, 0xc991ff, 0x58ffb4];
export function field(s: State) {
  if (
    !fullBattle(s) ||
    s.venture ||
    s.trial ||
    (!s.rank && terrain(s) < 4 && !s.portal) ||
    s.wave < 2
  )
    return;
  const turn = s.wave === 3 ? s.round - Number(s.phase >= 7) : s.rivalTurn;
  const n = Math.max(0, turn) + terrain(s) + s.portal + s.wave;
  return { kind: n % 4, row: (n + Math.floor(n / 4)) % 2 };
}
export function forecast(s: State) {
  const z = field(s);
  return z ? (z.row ? "前排" : "后排") + zones[z.kind] : "";
}
export function resolveField(s: State, max: number) {
  const z = field(s);
  if (!z) return;
  for (const id of membersOnField(s)) {
    if (s.front[id] !== z.row || (id ? !alive(s, id) : !s.hp)) continue;
    const hp = id ? health(s, id - 1) : s.hp,
      limit = id ? allyStats(s, id - 1).hp : max;
    // 地形不直接击倒角色。雷区可封，火海按当前气血，毒雾侵蚀已损气血。
    const loss = [
      s.sealNext ? 0 : limit * 0.035,
      hp * 0.05,
      (limit - hp) * 0.06,
      -limit * 0.06,
    ][z.kind];
    const resist = [4, 6, 5][z.kind] === s.path;
    const cost = Math.max(
      hp - limit,
      Math.min(hp - 1, Math.round(resist ? loss * 0.5 : loss)),
    );
    if (id) s.wounds[id - 1] += cost;
    else s.hp -= cost;
    s.totals[(cost > 0 ? 2 : 1) * s.front.length + id] += Math.abs(cost);
  }
}
