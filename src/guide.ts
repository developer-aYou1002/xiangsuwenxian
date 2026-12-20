import { need, gate, title } from "./realms.ts";
import { crystals } from "./rites.ts";
import { jump } from "./hub.ts";
import type { State } from "./world.ts";
export const mentoring = () => ({ skipLessons: false });
export const tabLink = (i: number, name: string) =>
  `<button data-do="locate" data-i="${i}">${name}</button>`;
const lessons = (s: State) =>
  [
    [
      s.wins > 0,
      "击败首波",
      "队伍自动交战，可在顶部暂停。点战法能指定目标。",
      jump("war", "看战法"),
    ],
    [
      s.worn.some(Boolean),
      "穿戴首件装备",
      "每三波结算一次基础装备掉落。点穿戴 ↑ 选择新品阶。",
      tabLink(0, "装备"),
    ],
    [
      s.forge.some(Boolean),
      "强化一件装备",
      "攒够 18 铜，强化会在换装时保留。",
      tabLink(0, "强化"),
    ],
    [
      s.skill.some(Boolean),
      "修炼功法",
      "25 铜可学第一层。破竹诀三层强化群攻。",
      tabLink(1, "修炼"),
    ],
    [
      s.level > 0 || s.laps > 0,
      "首次突破",
      "积累 40 修为后点角色旁的突破。",
      tabLink(4, "看境界"),
    ],
    [
      s.team.some(Boolean) || s.bond.some(Boolean),
      "结识道友",
      "邀请道友加入队伍，在前后排间切换。",
      jump("team", "邀请道友"),
    ],
  ] as const;
export function objective(s: State) {
  if (s.trial)
    return ["渡劫中", "留意心魔和天雷预警。", tabLink(5, "回到战场")];
  if (s.venture)
    return ["完成试炼", "先结算当前路线。", jump("adventures", "看路线")];
  if (s.portal || s.region || s.mode)
    return ["历练中", "当前目标是击败本地首领。", tabLink(5, "看战况")];
  const task = lessons(s).find(([done]) => !done);
  if (task && !s.skipLessons && !s.clears && !s.laps && s.level < 5)
    return task.slice(1) as string[];
  if (s.level === 8) {
    const next = s.passages.findIndex((n) => !n);
    return [
      next < 0 ? "挑战仙宫" : "探索四界第 " + (next + 1) + " 关",
      "领悟法则、挑战界主和仙宫。",
      jump("cross", "跨界探索"),
    ];
  }
  if (s.unlocked < gate(s))
    return [
      "通过第 " + gate(s) + " 关",
      "在历练中选择已解锁的最远一关。",
      tabLink(2, "历练"),
    ];
  if (s.xp < need(s))
    return [
      "还需 " + (need(s) - s.xp) + " 修为",
      "自动推进可提高修为收益，卡关时可回到前一关。",
      tabLink(2, "选关"),
    ];
  if (s.jade < crystals(s))
    return [
      "还需 " + (crystals(s) - s.jade) + " 灵玉",
      "击败首领可以获得灵玉。",
      tabLink(2, "刷首领"),
    ];
  return [
    s.level >= 5 ? "准备渡劫" : "可以突破",
    "修为和材料已齐，点角色旁的突破按钮。",
    tabLink(4, "去突破"),
  ];
}
export function guide(s: State) {
  const [goal, tip, go] = objective(s);
  return `<h2>修仙指引 · ${title(s)}</h2><article><b>${goal}</b><p>${tip}</p>${go}</article>
 ${diagnosis(s)}${resources(s)}<details><summary>入门六步</summary>${lessons(s)
   .map(
     ([done, label, help, btn]) =>
       `<p>${done ? "✓" : "◇"} ${label} · ${help}</p>${btn}`,
   )
   .join("")}</details>
 <button data-do="lessons">${s.skipLessons ? "恢复新手提示" : "跳过新手提示"}</button>`;
}

import { report } from "./chiefs.ts";
import { foes, travel } from "./world.ts";
import { wornBy } from "./wardrobe.ts";
export const blockedRoute = (s: State) =>
  !!(s.mode || s.region || s.venture || s.trial || s.target);
export function gather(s: State, i: number) {
  if (blockedRoute(s) || !travel(s, i)) return false;
  s.auto = false;
  return true;
}
export function diagnosis(s: State) {
  const equipped = new Set(
    [0, ...s.team.filter(Boolean)].flatMap((id) => wornBy(s, id)),
  );
  const damaged = s.bag.filter((g) => equipped.has(g.id) && g.durability < 100);
  const upgrades = s.found.filter((tier, i) => tier > s.worn[i]).length;
  const reasons: string[] = [];
  if (s.lostTo) reasons.push(report(s, foes) + jump("studyLog", "战斗复盘"));
  if (damaged.length)
    reasons.push(
      "队伍有 " +
        damaged.length +
        " 件装备磨损，全部修复需 " +
        damaged.length * 100 +
        " 铜。" +
        jump("stash", "检查行囊"),
    );
  if (upgrades)
    reasons.push(
      "有 " + upgrades + " 个部位可换更高品阶。" + tabLink(0, "换装"),
    );
  if (!s.team.some(Boolean))
    reasons.push("当前独行，邀请道友分担伤害。" + jump("team", "道友"));
  if (s.result === 2 && s.team.some(Boolean))
    reasons.push(
      "上场败退，检查承伤和治疗分配。" +
        jump("summary", "队伍战报") +
        jump("war", "调整站位"),
    );
  if (!reasons.length)
    reasons.push(
      "暂无明显的装备或组队短板，可对照战报优化输出。" +
        jump("summary", "队伍战报"),
    );
  return (
    "<article><b>成长建议</b>" +
    reasons.map((v) => "<p>" + v + "</p>").join("") +
    "</article>"
  );
}
export function resources(s: State) {
  const best = Math.min(
    s.unlocked,
    Math.max(0, s.unlocked - Number(!s.clears)),
  );
  const route = (n: number) =>
    `<button data-do="gather" data-i="${n}" ${blockedRoute(s) ? "disabled" : ""}>循环第 ${n + 1} 关</button>`;
  const jade = crystals(s);
  return `<article><b>材料去向</b><p>灵玉 ${s.jade} · 玄铁 ${s.ore} · 药草 ${s.herbs} · 灵砂 ${s.dust}</p>
 <p>${blockedRoute(s) ? "先结束当前探索或装备追踪。" : "点击循环会重开所选关卡并关闭自动推进。"}${s.paused ? "当前已暂停。" : ""}</p>
 <p>灵玉和玄铁 · 首领每次至少各掉 ${1 + Math.floor(best / 4)} 份。${jade ? "本次突破还缺 " + Math.max(0, jade - s.jade) + " 枚灵玉。" : ""}</p>${route(best)}
 <p>药草 · 每两波获得 ${1 + s.cave} 份，首关适合速刷。</p>${route(0)}
 <p>铜钱和修为 · 推进到最高已解锁关卡。</p>${route(s.unlocked)}
 <p>灵砂 · 完成悬赏或分解多余装备。</p>${jump("missions", "接悬赏")}${jump("stash", "行囊")}
 <p>界源与神髓 · 飞升后挑战四界和仙宫。</p>${jump("cross", "跨界探索")}</article>`;
}
