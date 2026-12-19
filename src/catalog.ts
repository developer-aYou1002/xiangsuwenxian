import type { State } from "./world.ts";
import { patterns, slotAt } from "./relicBook.ts";
import { lands, openLand } from "./atlas.ts";
import { lords } from "./landlords.ts";
import { parts, bonuses, mainStat, effects } from "./loot.ts";
export function catalog(s: State) {
  return (
    `<h2>首领图鉴 · ${s.collected.reduce((a, b) => a + b, 0)}/${s.collected.length}</h2>
<p>十地首领有 30% 概率掉落当地专属灵装，三件等概率。法器起，随机附加词条。成功入囊永久点亮。</p>` +
    patterns
      .map(
        (name, n) =>
          `<article><b>${lands[n]} · ${lords[n][0]}</b>　${openLand(s, n) ? "已开放" : "需通关" + lands[n - 1]}<p>${name} · ${effects[n + 5]}</p>${[
            0, 1, 2,
          ]
            .map((j) => {
              const i = n * 3 + j,
                slot = slotAt(i);
              return `<p>${s.collected[i] ? "◆" : "◇"} ${name}${parts[slot]} · ${bonuses[mainStat[slot]]} +2 起 · ${s.collected[i] ? "已集" : "未集"}</p>`;
            })
            .join("")}</article>`,
      )
      .join("")
  );
}
