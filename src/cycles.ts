import type { State } from "./world.ts";
export const cycles = () => ({ laps: 0, talents: [0, 0, 0] });
export const validCycles = (s: State) =>
  s.talents.length === 3 && s.talents.reduce((a, b) => a + b, 0) === s.laps;
export const canCycle = (s: State) =>
  s.level === 8 && !s.trial && !s.venture && !s.mode && !s.region;
export const gifts = ["剑心 · 攻击 +5", "金身 · 防御 +3", "长生 · 气血 +30"];
export const cost =
  "回到普通难度第一关，境界归凡，清空修为、领域选择与渡劫失败加成。保留关卡解锁、装备、道友、资源、功法、成就与各项纪录。";
export const cyclePage = (
  s: State,
) => `<article><b>飞升轮回 · 已历 ${s.laps} 世</b>
<p>飞升后回主线，可选一项永久天赋，历世叠加。确认后无法改选。</p><p>${cost}</p>
<p>确认时会覆盖本机上一次轮回备份。可先导出，恢复时在设置中导入。</p>
<div class="actions"><button data-do="export">导出当前存档</button><button data-do="oldCycle">导出上次轮回前存档</button></div>
${gifts.map((name, i) => `<button class="choice" data-do="cycle" data-i="${i}" ${canCycle(s) ? "" : "disabled"}>${name}<b>已选 ${s.talents[i]} 次</b></button>`).join("")}</article>`;
