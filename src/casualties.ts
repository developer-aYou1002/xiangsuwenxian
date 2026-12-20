import { activeRun } from "./season.ts";
import type { State } from "./world.ts";
import { companions } from "./journey.ts";
export const casualties = () => ({ injuries: [0, 0, 0, 0, 0], lineHit: false });
export const validCasualties = (s: State) =>
  (!s.lineHit || (activeRun(s) && !s.fork)) &&
  s.injuries.every(
    (v, k) => !v || (activeRun(s) && v <= 3 && (!k || !!s.partyIds[k - 1])),
  );
export const harmTotal = (s: State) => s.injuries.reduce((a, v) => a + v, 0);
export const penalty = (s: State) => Math.min(30, 4 * harmTotal(s));
export const fieldForce = (s: State) =>
  activeRun(s)
    ? Math.max(1, Math.floor((s.force * (100 - penalty(s))) / 100))
    : s.force;
export function injure(s: State, n: number) {
  const roster = [0, ...s.partyIds.flatMap((id, k) => (id ? [k + 1] : []))];
  for (let i = 0; i < n; i++) {
    const open = roster.filter((k) => s.injuries[k] < 3);
    if (!open.length) return;
    const index =
      (s.routeSeed + s.crossed + i + Number(s.lineHit)) % open.length;
    s.injuries[open[index]]++;
  }
}
export function woundPanel(s: State) {
  const names = [
    "主角",
    ...s.partyIds.map((id) => (id ? companions[id - 1][0] : "")),
  ];
  return `<details><summary>伤势 · 全队攻击 −${penalty(s)}% · 查看</summary><p>${names
    .map((v, k) =>
      v ? v + " " + ["无伤", "轻伤", "重伤", "濒危"][s.injuries[k]] : "",
    )
    .filter(Boolean)
    .join("　")}</p>
 <small>每关首次防线受击添一伤，伏兵、险峰过关另添一伤、两伤。每伤削弱 4% 攻击，最多 30%。防线与伤势持续至本次远征结束。</small></details>`;
}
