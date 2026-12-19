import { price } from "./fragments.ts";
import { capacity } from "./loot.ts";
import { tiers } from "./difficulty.ts";
import { explore } from "./world.ts";
import type { State } from "./world.ts";
import { patterns, slotAt } from "./relicBook.ts";
import { lands, openLand } from "./atlas.ts";
import { lords } from "./landlords.ts";
import { setText, parts, bonuses, mainStat, effects } from "./loot.ts";
export function track(s: State, i: number) {
  if (
    !Number.isInteger(i) ||
    i < 0 ||
    i >= s.collected.length ||
    s.venture ||
    s.trial ||
    s.mode
  )
    return false;
  if (i >= 30 && Math.floor(i / 3) - 8 !== s.rank) return false;
  const area = i < 30 ? Math.floor(i / 3) : Math.max(0, s.region - 1);
  if (s.region !== area + 1 && !explore(s, area)) return false;
  s.target = s.target === i + 1 ? 0 : i + 1;
  return true;
}
const available = (s: State, n: number) =>
  n < 10 ? openLand(s, n) : n - 8 === s.rank;
export function catalog(s: State) {
  return (
    `<h2>首领图鉴 · ${s.collected.reduce((a, b) => a + b, 0)}/${s.collected.length}</h2>
<p>十地首领有 30% 概率掉落当地专属灵装，三件等概率。法器起。噩梦、地狱、天劫的十地首领另有 15% 概率掉落本难度限定系列，仙器起。随机附加词条。成功入囊永久点亮。追踪会持续循环，目标自动锁定。取消后沿用原推进设置。每次首领未获得追踪目标，积 1 专属残片，可兑换锁定成品。</p>` +
    patterns
      .map(
        (name, n) =>
          `<article><b>${n < 10 ? lands[n] + " · " + lords[n][0] : tiers[n - 8] + "限定 · 任意十地首领"}</b>　${available(s, n) ? "已开放" : n < 10 ? "需通关" + lands[n - 1] : "请先在战法切换难度"}<p>${name} · ${effects[n + 5]}</p><p>套装追加 · ${setText(n + 5)}</p>${[
            0, 1, 2,
          ]
            .map((j) => {
              const i = n * 3 + j,
                slot = slotAt(i);
              return `<p>${s.collected[i] ? "◆" : "◇"} ${name}${parts[slot]} · ${bonuses[mainStat[slot]]} +${n < 10 ? 2 : 3} 起 · ${s.collected[i] ? "已集" : "未集"} <button data-do="extra" data-key="track" data-i="${i}" ${available(s, n) && !s.mode && !s.trial && !s.venture ? "" : "disabled"}>${s.target === i + 1 ? "停止追踪" : "追踪"}</button> <button data-do="extra" data-key="exchange" data-i="${i}" ${s.shards[i] >= price(i) && s.bag.length < capacity ? "" : "disabled"}>${s.bag.length >= capacity ? "满包" : "兑换"} ${s.shards[i]}/${price(i)}</button></p>`;
            })
            .join("")}</article>`,
      )
      .join("")
  );
}
