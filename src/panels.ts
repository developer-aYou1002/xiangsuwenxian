import { companions, party, price } from "./journey.ts";
import type { State } from "./world.ts";
import { skins, requirements, choose, look, unlocked } from "./journey.ts";
export function portrait(i: number) {
  return "face cast" + Math.floor(i / 4) + " col" + (i % 4);
}
export function button(key: string, i: number, label: string, ok = true) {
  return `<button data-do="extra" data-key="${key}" data-i="${i}" ${ok ? "" : "disabled"}>${label}</button>`;
}
function wardrobe(s: State) {
  return (
    "<h2>衣阁</h2><p>外观随境界变化，也可指定造型。收集对应装备后永久解锁。</p>" +
    button(
      "wear",
      0,
      "随境界 · " + skins[s.level >= 3 ? 2 : s.level ? 0 : 1],
      !!s.skin,
    ) +
    '<div class="looks">' +
    skins
      .map((name, i) =>
        button(
          "wear",
          i + 1,
          `<i class="${portrait(i)}"></i>A0${i + 1} ${name}<small>${look(s) === i + 1 ? "穿戴中" : unlocked(s, i) ? "幻化" : requirements[i] + "解锁"}</small>`,
          unlocked(s, i) && s.skin !== i + 1,
        ),
      )
      .join("") +
    "</div>"
  );
}
export function panel(s: State, key: string, i: number) {
  if (["team", "invite", "swap", "gift"].includes(key)) {
    party(s, key, i);
    return team(s);
  }
  if (key === "wear") choose(s, i);
  return wardrobe(s);
}
function team(s: State) {
  return (
    "<h2>结伴同行</h2><p>可携两人，双好感 ≥ 3 时合击伤害 +50%。法器每阶提升 3 点助攻基础。余额 " +
    s.gold +
    " 铜</p>" +
    companions
      .map(([name, skill, story], i) => {
        const rank = s.bond[i],
          gear = s.relic[i],
          active = s.team.includes(i + 1);
        return `<article><i class="${portrait(i + 4)}"></i><b>${name} · 好感 ${rank}</b><p>${skill}</p>${rank >= 3 ? "<p>「" + story + "」</p>" : ""}<div class="actions">${button("invite", i, s.unlocked < i ? "通关第 " + i + " 关" : rank === 5 ? "知己" : (rank ? "赠礼 " : "结识 ") + price(rank), s.unlocked >= i && rank < 5 && s.gold >= price(rank))}${rank ? button("swap", i, active ? "离队" : "上阵", active || s.team.includes(0)) + button("gift", i, "法器 +" + gear + (gear < 5 ? " ↑ " + price(gear) : ""), gear < 5 && s.gold >= price(gear)) : ""}</div></article>`;
      })
      .join("")
  );
}
