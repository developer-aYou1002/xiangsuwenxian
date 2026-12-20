import { equip, cost, improve, type State } from "./world.ts";
import { workshop, wornBy } from "./wardrobe.ts";
export const labels = [
  "穿戴更高品阶基础装备",
  "均衡强化装备",
  "均衡修炼功法",
  "修复上阵装备",
];
export function preview(source: State, i: number) {
  const s = structuredClone(source);
  let count = 0;
  if (i === 0) {
    s.found.forEach((tier, k) => {
      if (tier > s.worn[k] && equip(s, k, tier)) count++;
    });
  } else if (i === 3) {
    for (const owner of [0, ...s.team.filter(Boolean)]) {
      for (const id of wornBy(s, owner))
        if (id && workshop(s, "repair", id, owner)) count++;
    }
  } else if (i === 1 || i === 2) {
    const kind = i === 1 ? "forge" : "skill";
    for (let j = 0; j < 36; j++) {
      const k = [0, 1, 2]
        .filter((k) => cost(s, kind, k) > 0)
        .sort((a, b) => s[kind][a] - s[kind][b])[0];
      if (k === undefined || !improve(s, kind, k)) break;
      count++;
    }
  }
  return { s, count, price: source.gold - s.gold };
}
export function batchPage(s: State) {
  return `<h2>批量操作</h2><p>当前 ${s.gold} 铜。强化和修炼从最低等级起，按余额持续提升，最高十二级。修理按主角、上阵顺序每件 100 铜。仅处理可负担的项目，不分解装备。</p>${labels
    .map((name, i) => {
      const { count, price } = preview(s, i);
      return `<article><b>${name}</b><p>${count} 次 · 消耗 ${price} 铜</p><button data-do="batchApply" data-i="${i}" ${count ? "" : "disabled"}>预览并确认</button></article>`;
    })
    .join("")}`;
}
