import { stats, type State } from "./world.ts";
import { allyStats, professions } from "./followers.ts";
import {
  loadout,
  score,
  equipped,
  wearer,
  manage,
  parts,
  title,
  type Gear,
} from "./loot.ts";
import { measure } from "./drills.ts";
export const compareLink = (id: number) =>
  `<button data-do="extra" data-key="compare${id}" data-section="compare${id}">对比</button>`;
function values(s: State, id: number) {
  const { atk, def, crit } = id ? allyStats(s, id - 1) : stats(s);
  const kit = loadout(s, id);
  return [atk, def, crit, kit.drain, kit.splash, kit.pierce];
}
export function alternative(s: State, g: Gear, owner: number) {
  const t = structuredClone(s);
  if (wearer(s, g.id) !== owner) manage(t, "don", g.id, owner);
  return t;
}
const signed = (n: number) => (n > 0 ? "+" + n : String(n));
const name = (id: number) => (id ? professions[id - 1] : "主角");
export function comparePage(s: State, key: string, owner: number) {
  const id = Number(key.replace(/^compare(Test)?/, "")),
    g = s.bag.find((v) => v.id === id);
  const back =
    '<button data-do="extra" data-key="stash" data-section="stash">返回行囊</button>';
  if (!g) return back + "装备已不在行囊中";
  const current = equipped(s, owner)[g.slot],
    before = values(s, owner);
  const cohort = s.bag
    .filter((v) => v.slot === g.slot)
    .sort((a, b) => score(b, owner) - score(a, owner));
  const cols = [
    s.bag.find((v) => v.id === current),
    g,
    ...cohort.filter((v) => v.id !== current && v.id !== id).slice(0, 2),
  ];
  const names = ["评分", "攻击", "防御", "暴击%", "吸血%", "群伤%", "破甲"];
  const rows = cols.map((v) =>
    v
      ? [score(v, owner), ...values(alternative(s, v, owner), owner)]
      : [0, ...before],
  );
  const next = alternative(s, g, owner);
  const test = key.startsWith("compareTest");
  const dps = (n: number) => {
    const a = measure(s, n)[0] / 60,
      b = measure(next, n)[0] / 60;
    return `<p>${n} 桩 · ${a.toFixed(1)} → ${b.toFixed(1)}（${signed(+(b - a).toFixed(1))}）</p>`;
  };
  return `<h2>${name(owner)} · ${parts[g.slot]}对比</h2>${back}<p>试穿 #${id} · ${title(g)}</p>
<table class="compare"><thead><tr><th>项目</th>${cols.map((v, i) => `<th>${i === 0 ? "当前" : i === 1 ? "试穿" : "候选"}<br>${v ? "#" + v.id : "空"}</th>`).join("")}</tr></thead>
<tbody>${names.map((n, j) => `<tr><th>${n}</th>${rows.map((r, k) => `<td>${k ? signed(r[j] - rows[0][j]) : r[j]}</td>`).join("")}</tr>`).join("")}</tbody></table>
<p>首列为当前值，其余为变化量。评分按职业权重估算。属性计入套装和加工，暗金触发请用演武实测。</p>
<article><b>全队 60 秒演武 · 秒伤</b>${test ? dps(1) + dps(5) : `<div class="actions"><button data-do="extra" data-key="compareTest${id}">模拟试穿</button></div>`}<p>仅在副本数据中试穿。木桩不反击，无法衡量免死与防御。未上阵道友不参与输出。</p></article>
<h3>同部位 · ${cohort.length} 件</h3>${cohort.map((v) => `<article><b>#${v.id} ${title(v)}</b><p>评分 ${score(v, owner)} · ${wearer(s, v.id) < 0 ? "闲置" : name(wearer(s, v.id))}</p>${compareLink(v.id)}</article>`).join("")}`;
}
