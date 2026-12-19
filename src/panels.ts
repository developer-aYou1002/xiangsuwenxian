import { companions, party, price } from "./journey.ts";
import { train, traits, books, ranks, roots, effects } from "./training.ts";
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
  if (
    [
      "arts",
      "book",
      "mount",
      "fuse",
      "meridian",
      "root",
      "home",
      "pills",
      "pet",
      "craft",
      "cave",
    ].includes(key)
  ) {
    train(s, key, i);
    return ["home", "pills", "pet", "craft", "cave"].includes(key)
      ? home(s)
      : library(s);
  }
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
function option(s: State, key: string, i: number, label: string) {
  return button(key, i, label, train(structuredClone(s), key, i));
}
function upgrade(s: State, key: "cave" | "meridian", name: string) {
  return option(
    s,
    key,
    0,
    name +
      " " +
      s[key] +
      (s[key] < 6 ? " ↑ " + 100 * (s[key] + 1) ** 2 + " 铜" : " 已满"),
  );
}
function home(s: State) {
  const a = traits(s);
  return `<h2>洞府</h2><p>铜钱 ${s.gold} · 药草 ${s.herbs} · 玄铁 ${s.ore}<br>每两次击杀采药 ${1 + s.cave} 株，首领掉落玄铁。悟性使每次击杀额外获得 ${a.insight} 修为。</p>
${upgrade(s, "cave", "扩建 · 采药与悟性")}
<article>丹房与灵兽<p>淬体丹永久增加 15 气血。灵狐每阶追加 4 伤害。</p><div class="actions">${option(s, "pills", 0, "炼丹 " + s.pills + "/6 · 4 草")}${option(s, "pet", 0, "灵狐 " + s.pet + "/6 · 6 草")}</div></article>
<article>炼器 · 云纹套装 ${a.sets} 阶<p>锻成自动穿戴。三件齐升每阶再加 5 攻、1 防，福缘 ${a.luck}% 额外得铁。</p>${["发冠 · 防御 +2", "步履 · 闪避 +2% 身法 +3", "腰带 · 气血 +24"].map((n, i) => "<p>" + n + "　" + option(s, "craft", i, "+" + s.craft[i] + (s.craft[i] < 6 ? " ↑ " + (s.craft[i] + 1) + " 铁" : " 已满")) + "</p>").join("")}</article>`;
}
function library(s: State) {
  const a = traits(s);
  return `<h2>藏经阁</h2><p>铜钱 ${s.gold} · 玄铁 ${s.ore} · 闪避 ${a.dodge}%<br>每击积蓄 ${20 + a.speed} 内力，满百自动释放。每通一脉加 2 攻、1 身法、4 爆发伤害。</p>
${upgrade(s, "meridian", "通脉")}
<p>武者可择灵根 · 每次 80 铜</p><div class="actions">${roots
    .slice(1)
    .map((name, i) =>
      option(s, "root", i + 1, (s.root === i + 1 ? "✓ " : "") + name),
    )
    .join("")}</div>
<p>任选两门装配。宗师携两门三层武学，可融合，双修时爆发追加半次攻击。</p>
${option(s, "fuse", 0, s.fusion ? "已融会" : "融合 · 5 铁")}
${books
  .map((name, i) => {
    const v = s.manual[i];
    return `<article><b>${name} · ${ranks[v]}</b><p>${effects[i]}</p><div class="actions">${option(s, "book", i, i > s.unlocked ? "通关第 " + i + " 关" : v === 6 ? "圆满" : "研习 " + 40 * (1 + v) ** 2 + " 铜")}${option(s, "mount", i, s.school.includes(i + 1) ? "卸下" : "装配")}</div></article>`;
  })
  .join("")}`;
}
