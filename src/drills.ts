import { trainingStep, travel, type State } from "./world.ts";
import { pathsInfo, stunned } from "./paths.ts";
import { professions } from "./followers.ts";
const empty = () => Array<number>(19).fill(0);
export const drills = () => ({
  drillTargets: 0,
  priorTargets: 0,
  recentDrill: empty(),
  priorDrill: empty(),
});
export const validDrills = (s: State) =>
  [0, 1, 5].includes(s.drillTargets) &&
  [0, 1, 5].includes(s.priorTargets) &&
  [s.recentDrill, s.priorDrill].every(
    (v) =>
      v[0] === v.slice(6).reduce((a, b) => a + b, 0) &&
      v[1] <= v[2] &&
      v[2] <= 600 &&
      v[3] <= v[0] &&
      v[4] <= 600 &&
      v[5] <= 8,
  );
export function measure(source: State, targets: number) {
  const s = structuredClone(source);
  Object.assign(s, {
    rank: 0,
    trial: 0,
    venture: 0,
    paused: false,
    mode: 0,
    region: 0,
    turn: 0,
    queued: 0,
    inner: 0,
    elapsedTicks: 0,
    comboCount: 0,
    comboAt: 0,
    echoAt: 0,
  });
  travel(s, 0);
  for (const a of [
    s.attacks,
    s.heroCD,
    s.cooldown,
    s.pulseCount,
    s.spellCD,
    s.comboCD,
    s.totals,
  ])
    a.fill(0);
  s.enemy = 1e10;
  s.flank = s.flank.map((_, i) => (i < targets - 1 ? 1e10 : 0));
  s.groupSize = targets;
  const row = empty();
  row[5] = s.path;
  for (let i = 0; i < 600; i++) {
    const e = trainingStep(s);
    if (e?.type === "hit") {
      row[2]++;
      row[1] += Number(!!e.critical);
      const id = e.actor || 0;
      row[3] = Math.max(row[3], s.totals[id] - row[6 + id]);
      row[6 + id] = s.totals[id];
    }
    if (stunned(s) || s.sealNext) row[4]++;
  }
  row[0] = row.slice(6).reduce((a, b) => a + b, 0);
  return row;
}
function result(row: number[], title: string) {
  if (!row[2]) return "";
  return `<article><b>${title} · ${pathsInfo[row[5]][0]} · 秒伤 ${(row[0] / 60).toFixed(1)}</b>
<p>总伤 ${row[0]} · 单击最高 ${row[3]} · 全队暴击 ${((100 * row[1]) / row[2]).toFixed(1)}% · 控制覆盖 ${(row[4] / 6).toFixed(1)}%</p>
${row
  .slice(6)
  .map((n, i) =>
    n
      ? `<p>${i ? professions[i - 1] : "主角"}　${n} · ${((100 * n) / row[0]).toFixed(1)}%</p><progress style="width:100%;accent-color:#e8be69" value="${n}" max="${row[0]}"></progress>`
      : "",
  )
  .join("")}</article>`;
}
export function drillPage(s: State, key: string, i: number) {
  if (key === "studyRun" && [1, 5].includes(i)) {
    s.priorDrill = s.recentDrill;
    s.recentDrill = measure(s, i);
    s.priorTargets = s.drillTargets;
    s.drillTargets = i;
  }
  return `<p>按当前阵容模拟 60 秒。普通第一关晴天，满血、冷却归零，木桩不还手。统计有效伤害和控制状态时长，不消耗资源、不计战绩。</p>
<div class="actions"><button data-do="extra" data-key="studyRun" data-i="1">单桩测试</button><button data-do="extra" data-key="studyRun" data-i="5">五桩测试</button></div>
${s.priorTargets ? (s.drillTargets === s.priorTargets ? "较上次秒伤变化 " + ((s.recentDrill[0] - s.priorDrill[0]) / 60).toFixed(1) : "两次木桩数不同") : ""}${result(s.recentDrill, "本次 " + s.drillTargets + " 桩")}${result(s.priorDrill, "上次 " + s.priorTargets + " 桩")}`;
}
