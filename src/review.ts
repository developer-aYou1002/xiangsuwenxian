import { lostAbove } from "./beyond.ts";
import type { State, Event } from "./world.ts";
import { professions } from "./followers.ts";
import { tiers } from "./difficulty.ts";
import { pathsInfo } from "./paths.ts";
import { lords } from "./landlords.ts";
import { foes } from "./world.ts";
const blank = () => Array<number>(48).fill(0);
export const review = () => ({
  trailNow: blank(),
  trailLast: blank(),
  trailLost: blank(),
  defeat: Array<number>(9).fill(0),
  reviewResult: 0,
});
export const validReview = (s: State) =>
  s.reviewResult <= 2 &&
  s.defeat[0] <= 4 &&
  s.defeat[1] <= 8 &&
  s.defeat[2] <= 3 &&
  [s.trailNow, s.trailLast, s.trailLost].every((row) =>
    row.every((v, i) => (i % 6 === 1 ? v <= 2 : i % 6 === 2 ? v <= 12 : true)),
  );
export function record(s: State, e: Event | undefined) {
  if (!e || !(e.type === "hit" || e.type === "hurt")) return;
  const hit = e.type === "hit";
  s.trailNow.splice(0, 6);
  s.trailNow.push(
    s.duration,
    hit ? 1 : 2,
    e.actor || e.target || 0,
    e.amount,
    s.hp,
    Number(hit ? e.critical : s.interrupted),
  );
  if (!hit && !s.hp) {
    s.trailLost = s.trailNow.slice();
    s.defeat = [
      s.rank,
      s.path,
      s.raidTicks ? 1 : s.nightRun ? 2 : s.climbing ? 3 : 0,
      s.peak + 1,
      s.flank.filter(Boolean).length,
      Number(s.front[0]),
      s.team.filter((id) => id && s.wounds[id - 1] === 9999).length,
      Number(s.furious || s.round >= 18),
      s.medicine,
    ];
  }
}
export function archive(s: State, result: number) {
  if (result !== 3 && s.duration) {
    s.trailLast = s.trailNow.slice();
    s.reviewResult = result;
  }
  s.trailNow.fill(0);
}
function timeline(row: number[]) {
  let html = "";
  for (let i = 0; i < row.length; i += 6) {
    const [t, kind, id, value, hp, special] = row.slice(i, i + 6);
    if (!kind) continue;
    html += `<p>${(t / 10).toFixed(1)}s · ${id ? professions[id - 1] : "主角"} ${kind === 1 ? (special ? "暴击" : "出手") : special ? "封招后承伤" : "承伤"} ${value} · 主角余血 ${hp}</p>`;
  }
  return html || "<p>暂无出手记录</p>";
}
export function recap(s: State) {
  const [rank, path, mode, floor, adds, front, dead, rage, pills] = s.defeat;
  const enemy =
    mode === 1
      ? "沧海龙尊"
      : mode === 2
        ? "月蚀夜魇"
        : mode === 3
          ? "无尽塔 " + floor + " 层"
          : s.portalLoss
            ? lostAbove(s)
            : s.lostTo > 8
              ? lords[s.lostTo - 9][0]
              : foes[s.lostTo - 1];
  const tips = [
    rage ? "首领狂暴，试试换上斩杀与爆发技能。" : "",
    adds ? "侧翼仍有 " + adds + " 人，试用雷链或感电清场。" : "",
    dead ? dead + " 名道友倒下，调高群疗阈值。" : "",
    front ? "主角在前排，可让道友吸引火力。" : "",
    !pills ? "回春丹已空，战前补充药草炼丹。" : "",
  ].filter(Boolean);
  return `<p>记录最近八次出手与反击，数值为单次招式伤害，含过量部分。贡献请看队伍战报。</p>
${s.trailLost.some(Boolean) ? `<article><b>最近败退 · ${enemy} · ${tiers[rank]} · ${pathsInfo[path][0]}</b><p>致命一击 ${s.finalHit} · 敌方主目标剩余 ${s.leftPct}%</p><p>${tips.join("") || "留镇魔印打断重击，或提高护甲。"}</p>${timeline(s.trailLost)}</article>` : "<p>本版尚无败退记录。</p>"}
<article><b>上一场 · ${["未结算", "胜利或达时", "败退"][s.reviewResult]}</b>${timeline(s.trailLast)}</article><article><b>本场</b>${timeline(s.trailNow)}</article>`;
}
