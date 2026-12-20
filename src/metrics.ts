import type { State } from "./world.ts";
// 每列按主角、道友的固定编号存储，换位、离队不会改写已发生的贡献。
const blank = (): number[] => Array(15).fill(0);
export const metrics = () => ({
  totals: blank(),
  previous: blank(),
  duration: 0,
  lastDuration: 0,
  lastMode: 0,
  lastStage: 0,
  result: 0,
});
export function validMetrics(s: State) {
  return (
    s.lastMode <= 2 &&
    s.lastStage <= 11 &&
    s.result <= 3 &&
    Boolean(s.lastDuration) === Boolean(s.result)
  );
}
export const enemyLife = (s: State) =>
  s.twin + s.enemy + s.flank.reduce((a, b) => a + b, 0);
export const teamLifeDelta = (s: State) =>
  s.hp - s.wounds.reduce((a, b) => a + b, 0);
export function closeBattle(s: State, result: number) {
  if (!s.duration) return;
  s.previous = s.totals;
  s.totals = Array(s.previous.length).fill(0);
  s.lastDuration = s.duration;
  s.duration = 0;
  s.result = result;
  s.lastPalace = s.palace;
  s.lastPortal = s.portal;
  s.lastRegion = s.region;
  s.lastMode = s.mode;
  s.lastStage = s.stage;
}
export function table(names: string[], numbers: number[], ticks: number) {
  const sum = numbers.reduce((a, b) => a + b, 0);
  return `<table class="metrics"><thead><tr><th>成员</th><th>输出</th><th>秒伤</th><th>治疗</th><th>承伤</th><th>贡献</th></tr></thead><tbody>${names
    .slice(0, numbers.length / 3)
    .map((name, i) => {
      const d = numbers[i],
        h = numbers[numbers.length / 3 + i],
        taken = numbers[(2 * numbers.length) / 3 + i];
      return `<tr><th>${name}</th><td>${d}</td><td>${((d * 10) / Math.max(1, ticks)).toFixed(1)}</td><td>${h}</td><td>${taken}</td><td>${sum ? Math.round((100 * (d + h + taken)) / sum) : 0}%</td></tr>`;
    })
    .join("")}</tbody></table>`;
}
