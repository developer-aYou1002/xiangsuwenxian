import { expeditionId } from "./season.ts";
import type { State } from "./world.ts";
import { available, enlist, deploy, finish } from "./surge.ts";
export const fronts = () => ({
  depth: 0,
  endlessBest: 0,
  runs: [0, 0, 0, 0],
  wagon: 0,
});
export const validFronts = (s: State) =>
  s.wagon <= s.fortMax &&
  (s.venture === 3 ? s.wagon > 0 && s.depth < 3 : s.wagon === 0) &&
  (s.venture === 2 || s.venture === 3 || s.depth === 0);
export const rules = [
  "每轮更强，击退一波立即得铜钱，恢复一成防线。失守或撤离保留收益。",
  "护送灵车闯过三处埋伏。漏网之敌会越过防线损坏灵车。送达获 12 玄铁。",
  "十秒内击退四十只疾行兽，超时失败。成功获 10 灵砂。",
  "封锁剑雨和寒潮，抵挡三十只铁甲兽。成功获 5 灵玉。",
];
export function front(s: State, k: number) {
  if (!available(s) || ![2, 3, 4, 5].includes(k)) return false;
  enlist(s, k);
  if (k === 3) s.wagon = s.fortMax;
  deploy(s, [0, 0, 20, 20, 40, 30][k], [0, 0, 50, 82, 135, 210][k]);
  return true;
}
export function passed(s: State) {
  const k = s.venture;
  if (k === 2) {
    s.depth++;
    s.endlessBest = Math.max(s.depth, s.endlessBest);
    s.runs[0]++;
    s.gold += s.depth * 10 * (1 + s.rank);
    s.fort = Math.min(s.fortMax, s.fort + Math.ceil(s.fortMax / 10));
    deploy(
      s,
      Math.min(50, 20 + s.depth * 10),
      50 + 30 * s.depth + s.depth * s.depth * 4,
    );
    return;
  }
  if (k === 3 && ++s.depth < 3) {
    deploy(s, 20 + 10 * s.depth, 82 + 45 * s.depth);
    return;
  }
  const bonus = k === 3 ? { ore: 12 } : k === 4 ? { dust: 10 } : { jade: 5 };
  s.runs[k - 2]++;
  finish(s, 1, { gold: 100 * (1 + s.rank), ...bonus });
}
export function condition(s: State) {
  switch (s.venture) {
    case 2:
      return "第 " + (s.depth + 1) + " 波";
    case 3:
      return "第 " + (s.depth + 1) + " 段 · 车 " + s.wagon;
    case 4:
      return ((100 - s.clockwise) / 10).toFixed(1) + " 秒";
    case expeditionId:
      return "第 " + (s.crossed + 1) + "/5 关";
    case 7:
      return "第 " + (s.guardWave + 1) + "/3 波 · 留守 " + s.wardens + " 人";
    case 5:
      return "禁术";
    default:
      return "";
  }
}
