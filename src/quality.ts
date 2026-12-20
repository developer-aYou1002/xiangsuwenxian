export const quality = () => ({ detailLevel: 0 });
export const validQuality = (s: { detailLevel: number }) => s.detailLevel <= 2;
export const detailNames = ["完整", "均衡", "省电"];
export const refreshMs = [0, 1000 / 30, 1000 / 20];
export const motes = [18, 8, 0];
export const qualityPanel = (level: number) =>
  `<p>画面表现 · ${detailNames[level]}</p><div class="actions research">${detailNames.map((v, i) => `<button data-do="detail" data-i="${i}" aria-pressed="${i === level}">${v}</button>`).join("")}</div><p>均衡和省电限制场景更新频率至每秒约 30 / 20 次。省电关震屏、天气与装饰粒子，保留技能、地形和目标提示。战斗速度不变。</p>`;
