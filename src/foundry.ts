import type { State } from "./world.ts";
import { title, type Gear } from "./loot.ts";
import { legends, imbue } from "./umbral.ts";
export function tool(key: string, id: number, name: string, on = true) {
  return `<button data-do="extra" data-key="mill${key}" data-i="${id}" ${on ? "" : "disabled"}>${name}</button>`;
}
export const entry = (g: Gear) =>
  `<button data-do="extra" data-key="millItem${g.id}" data-section="millItem${g.id}" data-i="${g.id}">天工坊</button>`;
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
  if (key.startsWith("millDark")) imbue(s, g, Number(key.slice(8)));
  return (
    `<h2>天工坊</h2>${back}<article><b>${title(g)} #${g.id}</b><p>铜钱 ${s.gold} · 灵砂 ${s.dust}</p></article>` +
    darkPage(s, g)
  );
}
