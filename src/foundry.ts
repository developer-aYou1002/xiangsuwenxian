import { merge, awaken, formulas, spiritValue } from "./potential.ts";
import { quote, temper, power } from "./temper.ts";
import { stones, words, word, socket, unseat, inlays } from "./sockets.ts";
import type { State } from "./world.ts";
import { bonuses, title, type Gear } from "./loot.ts";
import { legends, imbue } from "./umbral.ts";
export function tool(key: string, id: number, name: string, on = true) {
  return `<button data-do="extra" data-key="mill${key}" data-i="${id}" ${on ? "" : "disabled"}>${name}</button>`;
}
export const entry = (g: Gear) =>
  `<button data-do="extra" data-key="millItem${g.id}" data-section="millItem${g.id}" data-i="${g.id}">天工坊</button>`;
function soulPage(s: State, g: Gear) {
  const line = (m: number) => bonuses[Math.floor(m / 10)] + "+" + (m % 10);
  if (g.soul)
    return `<article><b>${g.soul[2] ? "已觉醒" : "合成潜能"} · ${bonuses[g.soul[0]]} +${spiritValue(g)}</b><p>保留原始词条，洗炼不会改变潜能。</p>${g.soul[2] ? "" : tool("Awake", g.id, g.temper?.[1] ? "潜能翻倍 · 1000 铜 15 砂" : "升至一星后觉醒", !!g.temper?.[1] && s.dust >= 15 && s.gold >= 1000)}</article>`;
  return `<article><b>词条合成</b><p>选择两条原属性合成一条独立潜能。保留原词条，每件限选一次，消耗 10 砂。</p>${
    g.mods.length < 2
      ? "先重铸至宝器。"
      : formulas(g)
          .map(
            ({ from, with: n, stat, value }, j) =>
              `<div class="actions">${tool("Mix" + j, g.id, line(from) + " 和 " + line(n) + " → " + bonuses[stat] + "+" + value, s.dust >= 10)}</div>`,
          )
          .join("")
  }</article>`;
}
function temperPage(s: State, g: Gear) {
  const [l, k] = g.temper || [0, 0];
  return `<article><b>精炼 +${l}/6　升星 ${k}/3</b><p>主属性额外 +${power(g)}。每次精炼 +1，每颗星 +2。转交保留。玄铁 ${s.ore}</p><div class="actions">${[
    false,
    true,
  ]
    .map((star) => {
      const q = quote(s, g, star);
      return tool(star ? "Star" : "Heat", g.id, q.label, q.ready);
    })
    .join("")}</div></article>`;
}
function holes(s: State, g: Gear) {
  const row = g.sockets || [],
    w = word(g);
  return `<article><b>灵孔 · ${row.length}/3　玄铁 ${s.ore}</b><p>独立于原有基础镶嵌。依次填入首个空孔，点击已镶石可拆解返 2 砂。</p>
<div class="actions">${row.map((n, j) => tool("Out" + j, g.id, j + 1 + " · " + stones[n], !!n)).join("")}${tool("Set0", g.id, "打孔 · 3 铁", s.ore >= 3 && row.length < 3)}</div>
<p>赤晶攻击、青玉防御、黄晶暴击各 +3。炎符吸血、霜符群伤、雷符破甲各 +2。每颗消耗 4 砂。</p>
<div class="actions">${stones
    .slice(1)
    .map((n, j) =>
      tool("Set" + (j + 1), g.id, n, row.includes(0) && s.dust >= 4),
    )
    .join("")}</div>
<p>符文之语 · ${w?.title ?? "未激活"}　${inlays(g)
    .map((n, j) => (n ? bonuses[j] + " +" + n : ""))
    .filter(Boolean)
    .join(" · ")}</p>
${words.map((v) => `<p>${v.title} · ${[...v.code].map((n) => stones[+n][0]).join("→")} · ${bonuses[v.index]} +${v.value}</p>`).join("")}</article>`;
}
function darkPage(s: State, g: Gear) {
  return `<article><b>暗金 · 玄晶 ${s.blackOre}</b><p>首领常规掉装时得 1 玄晶。通关后，困难以上首领还有约 5% 机会直接掉暗金。每件只能刻一种，仅主角佩戴生效，同名不叠加。</p>${g.dark ? legends[g.dark - 1].join(" · ") : legends.map(([n, d], i) => `<p>${d}</p>${tool("Dark" + (i + 1), g.id, "刻入 " + n + " · 5 晶", s.blackOre >= 5)}`).join("")}</article>`;
}
export function foundry(s: State, key: string, i: number, owner: number) {
  const g = s.bag.find(
    (x) => x.id === (key.startsWith("millItem") ? Number(key.slice(8)) : i),
  );
  const back =
    '<button data-do="extra" data-key="stash" data-section="stash">返回行囊</button>';
  if (!g) return back + "<p>该装备已不在行囊中。</p>";
  if (key.startsWith("millMix")) merge(s, g, Number(key.slice(7)));
  if (key === "millAwake") awaken(s, g);
  if (key === "millShow") s.showRegalia = !s.showRegalia;
  if (key === "millHeat" || key === "millStar")
    temper(s, g, key === "millStar");
  if (key.startsWith("millSet")) socket(s, g, Number(key.slice(7)));
  if (key.startsWith("millOut")) unseat(s, g, Number(key.slice(7)));
  if (key.startsWith("millDark")) imbue(s, g, Number(key.slice(8)));
  return (
    `<h2>天工坊</h2>${back}<article><b>${title(g)} #${g.id}</b><p>铜钱 ${s.gold} · 灵砂 ${s.dust}</p><p>暗金星芒 · 符文光环 · 觉醒灵翼，跟随穿戴者。</p>${tool("Show", g.id, s.showRegalia ? "隐藏灵装特效" : "显示灵装特效")}</article>` +
    temperPage(s, g) +
    soulPage(s, g) +
    holes(s, g) +
    darkPage(s, g)
  );
}
