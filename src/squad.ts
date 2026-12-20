import { marked, sideTarget } from "./commands.ts";
import { reachHit } from "./formation.ts";
import { talent } from "./heirlooms.ts";
import { hasDark } from "./umbral.ts";
import { exploit } from "./pressure.ts";
import { prime } from "./infusion.ts";
import { bestHit } from "./boards.ts";
import { amplify } from "./arrays.ts";
import { unite } from "./combos.ts";
import { deal } from "./twins.ts";
import { attune } from "./elements.ts";
import { afterStrike } from "./affixes.ts";
import { ambush, screen } from "./rivals.ts";
import { signature } from "./legends.ts";
import { pulse } from "./treasures.ts";
import { enemyLife, teamLifeDelta } from "./metrics.ts";
import { cast } from "./tactics.ts";
import { provoke } from "./formation.ts";
import { allyStats, alive, fallen, four } from "./followers.ts";
import { assist } from "./journey.ts";
import { loadout } from "./loot.ts";
import { absorb, transition } from "./chiefs.ts";
import type { State, Event } from "./world.ts";
export const fightState = () => ({
  wounds: four(),
  cooldown: four(),
  attacks: four(),
  healed: 0,
  sealNext: false,
});
export function validFight(s: State) {
  return (
    s.healed <= s.bond.length &&
    s.wounds.every(
      (v, i) =>
        (v === fallen || v < allyStats(s, i).hp) &&
        s.cooldown[i] <= 20 &&
        (s.bond[i] || !(v || s.cooldown[i] || s.attacks[i])),
    )
  );
}
export function rest(s: State) {
  s.wounds.fill(0);
  s.cooldown.fill(0);
  s.healed = 0;
}
export function injure(
  s: State,
  id: number,
  raw: number,
  afterDefense = false,
): Event {
  const i = id - 1,
    stats = allyStats(s, i);
  const hit = afterDefense ? raw : Math.max(1, raw - stats.def);
  const damage = id === 9 ? Math.floor(hit * 0.8) : hit;
  s.totals[2 * s.front.length + id] += Math.max(
    0,
    Math.min(stats.hp - s.wounds[i], damage),
  );
  s.wounds[i] += damage;
  if (s.wounds[i] >= stats.hp) s.wounds[i] = fallen;
  return { type: "hurt", target: id, amount: damage };
}
// 计时器以 100 毫秒为单位。进场和结算时继续冷却，错开出手以便逐次反馈。
export function act(
  s: State,
  heroMax: () => number,
  enemyMax: () => number,
  deer: boolean,
  heroReady = false,
): Event | undefined {
  for (const id of s.team)
    if (alive(s, id) && s.cooldown[id - 1]) s.cooldown[id - 1]--;
  if (
    s.phase < 6 ||
    s.phase >= 16 ||
    heroReady ||
    s.phase === 12 ||
    (!s.twin && !s.enemy && !s.flank.some(Boolean))
  )
    return;
  const id = s.team.find((id) => alive(s, id) && !s.cooldown[id - 1]);
  if (!id) return;
  const i = id - 1,
    stats = allyStats(s, i),
    kit = loadout(s, id);
  s.cooldown[i] = stats.interval;
  const count = ++s.attacks[i],
    critical = (count * 37 + id * 17) % 100 < stats.crit;
  const [fire, frost, storm, deerSet, general] = kit.special;
  if (
    (id === 4 && count % 4 === 0) ||
    (frost && count % Math.max(3, 7 - frost) === 0)
  )
    s.sealNext = true;
  const before = enemyLife(s),
    life = teamLifeDelta(s),
    hp = s.hp;
  const duet = unite(s, id, heroMax());
  const blessing = pulse(s, id, heroMax());
  ambush(s, id, stats.atk);
  const unique = signature(s, id, count, stats.atk, heroMax(), enemyMax());
  blessing.area += unique.area + duet.area;
  const bonus =
    duet.damage +
    unique.damage +
    blessing.damage +
    cast(s, i, heroMax(), enemyMax(), deer, stats.atk);
  const extra =
    s.questStep[i] >= 2
      ? Math.ceil(
          (stats.atk * talent(s, i, critical, heroMax(), enemyMax())) / 100,
        )
      : 0;
  const unscaled =
    extra +
    bonus +
    assist(s, heroMax(), [id]) * (critical ? 2 : 1) +
    (critical ? storm * 9 : 0) +
    (count % 5 === 0 ? fire * 18 : 0);
  const base = reachHit(s, id, exploit(s, amplify(s, id, attune(s, unscaled))));
  const boss = s.wave === 3;
  const amount =
    boss && marked(s) < 0 && !(s.twin && (s.focusTwin || !s.enemy))
      ? absorb(
          s,
          Math.max(
            1,
            screen(s, base) +
              general * 6 +
              kit.pierce -
              (deer ? 0 : Math.ceil(base * 0.1)),
          ),
          kit.pierce,
          true,
        )
      : screen(s, base);
  s.wounds[i] = Math.max(
    0,
    s.wounds[i] -
      deerSet * 2 -
      Math.floor((amount * Math.min(25, kit.drain)) / 100),
  );
  provoke(s, id, amount);
  const target = sideTarget(s);
  s.flank = s.flank.map((hp, n) =>
    Math.max(
      0,
      hp -
        (n === target
          ? amount
          : blessing.area + Math.floor((amount * kit.splash) / 100)),
    ),
  );
  prime(s);
  if (target < 0) deal(s, amount);
  bestHit(s, id, before - enemyLife(s));
  s.totals[id] += before - enemyLife(s);
  if (hasDark(s, 4)) s.hp = Math.min(s.hp, hp);
  s.totals[s.front.length + id] += teamLifeDelta(s) - life;
  afterStrike(s, enemyMax(), before - enemyLife(s));
  if (boss) transition(s, deer, enemyMax());
  if (!s.twin && !s.enemy && !s.flank.some(Boolean) && s.phase < 12)
    s.phase = 12;
  return {
    type: "hit",
    ...(target >= 0 ? { side: target } : {}),
    amount,
    actor: id,
    critical,
  };
}
