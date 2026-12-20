import { realmPulse, shell, edicts, decree } from "./season.ts";
import { recordRun } from "./warJournal.ts";
import {
  bountyPoints,
  evacLoot,
  activeRun,
  clearRun,
  clearedRoad,
} from "./expedition.ts";
import { fieldForce, injure } from "./casualties.ts";
import { grant, details, type Rewards } from "./settlement.ts";
import { empower, protectedHill, pulseWard } from "./mountain.ts";
import { marchEnemy } from "./layout.ts";
import { clearPath, nextLeg } from "./labyrinth.ts";
import { condition, passed } from "./fronts.ts";
import { stats, type State } from "./world.ts";
import { allyStats } from "./followers.ts";
import { hpScale, atkScale } from "./difficulty.ts";
const empty = (): number[] => Array(50).fill(0);
const session = () => ({
  venture: 0,
  swarm: empty(),
  march: empty(),
  army: 0,
  mobMax: 0,
  fort: 0,
  fortMax: 0,
  force: 0,
  armor: 0,
  clockwise: 0,
  blast: 0,
  freeze: 0,
  partyIds: [0, 0, 0, 0],
});
export const siege = () => ({
  ...session(),
  defended: 0,
  lastQuest: 0,
  outcome: 0,
  prize: 0,
  assist: true,
});
export const missions = [
  "",
  "兽潮防守",
  "无尽生存",
  "云关护送",
  "疾风限时",
  "禁术铁牢",
  "浮屿秘境",
  "山门保卫战",
  "周常远征",
];
export const sizes = [20, 30, 40, 50];
export const remaining = (s: State) => s.swarm.filter(Boolean).length;
export const available = (s: State) =>
  !!s.unlocked && !s.region && !s.trial && !s.mode && !s.venture;
export function validSiege(s: State) {
  if (
    (s.defended && !sizes.includes(s.defended)) ||
    s.outcome > 3 ||
    s.lastQuest >= missions.length
  )
    return false;
  if (!s.venture)
    return Object.entries(session()).every(([k, v]) => {
      const n = s[k as keyof ReturnType<typeof session>];
      return Array.isArray(n) ? n.every((x) => !x) : n === v;
    });
  return (
    !s.region &&
    !s.mode &&
    !s.trial &&
    !!s.unlocked &&
    s.venture < missions.length &&
    (s.fork ? s.army === 0 : sizes.includes(s.army)) &&
    s.fort > 0 &&
    s.fort <= s.fortMax &&
    s.force > 0 &&
    s.blast <= 65 &&
    s.freeze <= 80 &&
    (s.fork ? !s.swarm.some(Boolean) : s.swarm.some(Boolean)) &&
    s.swarm.every(
      (n, i) =>
        n <= s.mobMax &&
        s.march[i] <= 700 &&
        (i < s.army || (!n && !s.march[i])),
    ) &&
    s.partyIds.every((id) => !id || !!s.bond[id - 1])
  );
}
export function enlist(s: State, kind: number) {
  const hero = stats(s);
  s.venture = kind;
  s.force = hero.atk;
  s.armor = hero.def;
  s.fortMax = hero.hp;
  s.team.forEach((id, k) => {
    if (id) {
      const a = allyStats(s, id - 1);
      s.partyIds[k] = id;
      s.force += Math.ceil(a.atk * 0.75);
      s.fortMax += Math.floor(a.hp * 0.25);
      s.armor += Math.floor(a.def / 5);
    }
  });
  empower(s);
  s.fort = s.fortMax;
}
export function deploy(s: State, n: number, strength: number) {
  s.army = n;
  s.mobMax = Math.ceil(strength * hpScale[s.rank]);
  s.clockwise = 0;
  s.swarm.fill(0);
  s.march.fill(0);
  for (let i = 0; i < n; i++) {
    s.swarm[i] = s.mobMax;
    s.march[i] = 210 + Math.floor(i / 5) * 51 + (i % 5) * 5;
  }
}
export function surge(s: State, n: number) {
  if (!available(s) || !sizes.includes(n)) return false;
  enlist(s, 1);
  deploy(s, n, 25 + (n - 20) * 5);
  return true;
}
export function finish(s: State, result: number, rewards: Rewards = {}) {
  if (!s.venture) return;
  grant(s, activeRun(s) && result === 3 ? evacLoot(s) : rewards);
  if (activeRun(s)) {
    recordRun(s, result, bountyPoints(s));
    clearRun(s);
  }
  if (s.venture === 6) clearPath(s);
  s.guardWave = s.wardens = 0;
  s.depth = 0;
  s.wagon = 0;
  s.lastQuest = s.venture;
  s.outcome = result;

  Object.assign(s, session());
}
export function castOrder(s: State, ice: boolean) {
  if (s.fork || !s.venture || s.venture === 5 || s.paused) return false;
  if (ice) {
    if (s.freeze) return false;
    s.freeze = 80;
  } else {
    if (s.blast) return false;
    s.blast = 65;
  }
  return true;
}
function strike(s: State) {
  const ids = s.swarm
    .map((_, i) => i)
    .filter((i) => s.swarm[i])
    .sort((a, b) => s.march[a] - s.march[b]);
  const burst = s.blast === 65;
  if (!burst && s.clockwise % 6) return;
  for (const i of ids.slice(0, burst ? 14 : 4)) {
    const hit = Math.ceil(fieldForce(s) * shell(s) * (burst ? 0.85 : 1));
    s.swarm[i] = Math.max(
      0,
      s.swarm[i] - (s.packs[i % 5] === 2 ? Math.ceil(hit / 2) : hit),
    );
  }
}
export function siegeTick(s: State) {
  if (s.fork) return;
  s.clockwise++;
  if (activeRun(s)) s.expeditionTime++;
  pulseWard(s);
  if (s.assist && s.clockwise % 10 === 0) {
    if (!s.blast) castOrder(s, false);
    if (s.march.some((n, i) => n < 100 && s.swarm[i])) castOrder(s, true);
  }
  if (activeRun(s)) {
    s.fort -= realmPulse(s);
    if (s.fort <= 0) {
      finish(s, 2);
      return;
    }
  }
  strike(s);
  if (s.blast) s.blast--;
  if (s.freeze) s.freeze--;
  if (!s.swarm.some(Boolean)) {
    if (activeRun(s)) {
      clearedRoad(s);
      return;
    }
    if (s.venture === 7) {
      protectedHill(s);
      return;
    }
    if (s.venture === 6) {
      nextLeg(s);
      return;
    }
    if (s.venture !== 1) {
      passed(s);
      return;
    }
    s.defended = Math.max(s.defended, s.army);
    const reward = s.army * (s.rank + 1);
    finish(s, 1, { gold: reward, dust: reward / 10 });
    return;
  }
  if (s.venture === 4 && s.clockwise >= 100) {
    finish(s, 2);
    return;
  }
  if (s.freeze > 58) return;
  for (let i = 0; i < s.army; i++) {
    if (!s.swarm[i]) continue;
    marchEnemy(s, i);
    if (!s.march[i] && (s.clockwise + i) % 10 === 0) {
      if (activeRun(s) && !s.lineHit) {
        injure(s, 1);
        s.lineHit = true;
      }
      s.fort -= Math.max(
        2,
        Math.ceil(s.mobMax * 0.22 * atkScale[s.rank]) - s.armor,
      );
      if (s.venture === 3) s.wagon -= Math.ceil(s.mobMax * 0.18);
      if (s.fort <= 0 || (s.venture === 3 && s.wagon <= 0)) {
        finish(s, 2);
        return;
      }
    }
  }
}
export const summary = (s: State) =>
  s.lastQuest
    ? missions[s.lastQuest] +
      " · " +
      ["", "胜利", "挑战结束", "撤离"][s.outcome] +
      " · 铜钱 +" +
      s.prize +
      details(s)
    : "";
export const progress = (s: State) =>
  s.fork
    ? (activeRun(s) ? "周常远征" : "浮屿秘境") + " · 请点「择路」继续"
    : (activeRun(s) ? edicts[decree(s)][0] : missions[s.venture]) +
      " " +
      condition(s) +
      " · 剩 " +
      remaining(s) +
      "/" +
      s.army +
      " · 防线 " +
      s.fort +
      "/" +
      s.fortMax;
