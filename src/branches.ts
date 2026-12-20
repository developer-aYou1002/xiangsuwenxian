import { pathsInfo } from "./paths.ts";
import { guidance } from "./pressure.ts";
import { recap } from "./review.ts";
import { drillPage } from "./drills.ts";
import { deckPage } from "./decks.ts";
import { orderPage } from "./orders.ts";
import { formulaPage } from "./infusion.ts";
import type { State } from "./world.ts";
export const branches = () => ({ nodes: Array<number>(24).fill(0) });
export const points = (s: State) =>
  1 + Math.floor(s.unlocked / 3) + Number(!!s.clears);
export const spent = (s: State, id = s.path) =>
  s.nodes.slice((id - 1) * 3, id * 3).reduce((a, b) => a + b, 0);
export const validBranches = (s: State) =>
  s.nodes.every((n) => n <= 3) &&
  Array.from({ length: 8 }, (_, i) => spent(s, i + 1)).every(
    (n) => n <= points(s),
  );
export function invest(s: State, i: number) {
  if (
    !s.path ||
    !Number.isInteger(i) ||
    i < 0 ||
    i > 2 ||
    branch(s, i) >= 3 ||
    spent(s) >= points(s)
  )
    return false;
  s.nodes[(s.path - 1) * 3 + i]++;
  return true;
}
export function wash(s: State) {
  if (!s.path || !spent(s) || s.gold < 100) return false;
  s.gold -= 100;
  s.nodes.fill(0, (s.path - 1) * 3, s.path * 3);
  return true;
}
export const routes = [
  ["御剑", "三击追剑 +30%"],
  ["暴击", "暴击追伤 +24%"],
  ["万剑", "剑气群伤 +15%"],
  ["反伤", "反震伤害 +60%"],
  ["不灭", "低于半血每击恢复 2% 气血"],
  ["重拳", "每四击重拳 +65%"],
  ["吸血", "每击回复基础伤害的 6%"],
  ["残血", "每损失一成血增伤 3%"],
  ["献祭", "献出剩余气血 2%，增伤 18%"],
  ["连锁", "雷链群伤 +18%"],
  ["天雷", "每四击落雷 +70%"],
  ["麻痹", "麻痹时追加群伤 45%"],
  ["剧毒", "额外叠毒 3 层"],
  ["毒爆", "引爆时增伤 48%"],
  ["瘟疫", "溅射两倍毒层伤害"],
  ["灼烧", "每层灼烧增伤 5%"],
  ["爆裂", "每四击群伤 +65%"],
  ["涅槃", "半血以下每四击回复 10% 气血"],
  ["永冻", "冻结时追加 30% 群伤"],
  ["碎冰", "碎冰时增伤 60%"],
  ["冰盾", "冻结时获得基础伤害 18% 的盾"],
  ["灵兽军团", "每名出战道友群伤 +5%"],
  ["神兽", "基础增伤 7%，每级灵狐再加 2%，合计最高 19%"],
  ["合体", "携灵兽时增伤 15%、回气 2"],
];
export const branch = (s: State, k: number) =>
  s.nodes[(s.path - 1) * 3 + k] || 0;
export function develop(s: State, base: number, crit: boolean, max: number) {
  const a = branch(s, 0),
    b = branch(s, 1),
    c = branch(s, 2),
    n = s.charges;
  let hit = 0,
    area = 0;
  const bonus = (percent: number) => Math.ceil((base * percent) / 100);
  const heal = (v: number) => {
    s.hp = Math.min(max, s.hp + Math.ceil(v));
  };
  switch (s.path) {
    case 1:
      hit = bonus((n % 3 ? 0 : 30 * a) + (crit ? 24 * b : 0));
      area = bonus(15 * c);
      break;
    case 2:
      hit = Math.ceil(s.rebound * 0.6 * a) + bonus(n % 4 ? 0 : 65 * c);
      if (s.hp * 2 < max) heal(max * b * 0.02);
      break;
    case 3: {
      hit = bonus(3 * b * Math.floor((10 * (max - s.hp)) / max) + 18 * c);
      const sacrifice = Math.floor(s.hp * 0.02 * c);
      // 出手结束按净气血变化结算有效治疗，先抵消天赋的额外献祭成本。
      s.totals[s.front.length] += sacrifice;
      s.hp -= sacrifice;
      heal(base * a * 0.06);
      break;
    }
    case 4:
      area = bonus(18 * a + (n % 4 ? 0 : 45 * c));
      hit = bonus(n % 4 ? 0 : 70 * b);
      break;
    case 5:
      s.poison = Math.min(60, s.poison + a * 3);
      hit = bonus(n % 3 ? 0 : 48 * b);
      area = s.poison * 2 * c;
      break;
    case 6:
      hit = bonus((n % 4 || 4) * 5 * a);
      if (n % 4 === 0) {
        area = bonus(65 * b);
        if (s.hp * 2 < max) heal(max * c * 0.1);
      }
      break;
    case 7:
      if (n % 3 === 0) {
        area = bonus(30 * a);
        s.barrier = Math.min(200, s.barrier + bonus(18 * c));
      }
      if (n > 1 && n % 3 === 1) hit = bonus(60 * b);
      break;
    case 8:
      area = bonus(s.team.filter(Boolean).length * 5 * a);
      hit = bonus(Math.min(19, 7 + s.pet * 2) * b + (s.spirit ? 15 * c : 0));
      if (s.spirit) s.inner = Math.min(100, s.inner + 2 * c);
      break;
  }
  return { hit, area };
}
export const control = (key: string, i: number, label: string, on = true) =>
  `<button data-do="extra" data-key="${key}" data-i="${i}" ${on ? "" : "disabled"}>${label}</button>`;
const sections = [
  ["study", "天赋"],
  ["studyMix", "元素"],
  ["studyRules", "施法"],
  ["studyTeam", "阵容"],
  ["studyLab", "演武场"],
  ["studyLog", "复盘"],
];
export function studio(s: State, key: string, i: number) {
  if (key === "studyAdd") invest(s, i);
  if (key === "studyWash") wash(s);
  const active =
    key === "studyLog"
      ? 5
      : /^study(Lab|Run)$/.test(key)
        ? 4
        : /^study(Team|Record|Clear|Apply)$/.test(key)
          ? 3
          : /^study(Rules|Toggle|When|Value|What|On|Up)$/.test(key)
            ? 2
            : key === "studyMix"
              ? 1
              : 0;
  const body =
    active === 5
      ? recap(s)
      : active === 4
        ? drillPage(s, key, i)
        : active === 3
          ? deckPage(s, key, i)
          : active === 2
            ? orderPage(s, key, i)
            : active === 1
              ? formulaPage(s, i)
              : tree(s) +
                `<article><b>高难破阵</b><p>${guidance}</p></article>`;
  return (
    `<h2>流派研修 · ${pathsInfo[s.path][0]}</h2><div class="actions research">${sections.map(([k, n], j) => `<button aria-pressed="${active === j}" data-do="extra" data-key="${k}" data-section="${k}">${n}</button>`).join("")}<button data-do="extra" data-key="paths" data-section="paths">返回流派</button></div>` +
    body
  );
}
function tree(s: State) {
  if (!s.path) return "<p>请先切换至八种流派之一。</p>";
  return (
    `<p>可用 ${points(s) - spent(s)} / ${points(s)} 点 · 每派独立。初始 1 点，过第 3、6、9、12 关各得 1 点。</p><p>三条路线各有三阶。下列效果为每阶增量，伤害按出手基础值计算。</p>` +
    routes
      .slice((s.path - 1) * 3, s.path * 3)
      .map(
        ([name, note], k) =>
          `<article><b>${name}　${branch(s, k)}/3</b><p>${note}</p>${control("studyAdd", k, "研习 +1", spent(s) < points(s) && branch(s, k) < 3)}</article>`,
      )
      .join("") +
    control(
      "studyWash",
      0,
      "洗点 · 100 铜（持有 " + s.gold + "）",
      !!spent(s) && s.gold >= 100,
    )
  );
}
