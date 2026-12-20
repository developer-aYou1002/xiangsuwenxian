import type { State } from "./world.ts";
import { command, secondsLeft, yardLink } from "./yardUI.ts";
import { patterns, colors } from "./beastArt.ts";
import { shades } from "./variants.ts";
import { breeds } from "./beasts.ts";
export const pasture = () => ({ penned: [0, 0, 0], careDue: [0, 0, 0] });
export const validPasture = (s: State) =>
  s.penned.every((id, i) =>
    id
      ? i < s.houseTier &&
        s.penned.indexOf(id) === i &&
        !!s.aptitude[id - 1] &&
        s.careDue[i] <= s.elapsedTicks + 900
      : !s.careDue[i],
  );
export function tend(s: State, key: string, i: number) {
  if (!Number.isInteger(i) || !s.aptitude[i]) return false;
  const slot = s.penned.indexOf(i + 1);
  if (key === "yardPenAdd") {
    const free = s.penned.indexOf(0);
    if (slot >= 0 || free < 0 || free >= s.houseTier) return false;
    s.penned[free] = i + 1;
    return true;
  }
  if (slot < 0) return false;
  const due = s.careDue[slot];
  if (key === "yardPenTake" && due && s.elapsedTicks >= due) {
    s.careDue[slot] = 0;
    s.aptitude[i] = Math.min(100, s.aptitude[i] + 1);
    s.dust += 2;
    return true;
  }
  if (due) return false;
  if (key === "yardPenRemove") {
    s.penned[slot] = 0;
    return true;
  }
  if (key !== "yardPenFeed" || s.herbs < 4 || s.gold < 80) return false;
  s.herbs -= 4;
  s.gold -= 80;
  s.careDue[slot] = s.elapsedTicks + 900;
  return true;
}
export function penArt(s: State) {
  return s.penned
    .map((id, j) => {
      if (!id) return "";
      const i = id - 1,
        color = s.mutation[i] ? shades[s.variantKind[i]] : colors[i];
      const pixels = patterns[i]
        .map((line, y) =>
          [...line]
            .map((c, x) =>
              c === "."
                ? ""
                : `<rect x="${x}" y="${y}" width="1" height="1" fill="#${c === "k" ? "172138" : c === "w" ? "ffffe4" : color.toString(16).padStart(6, "0")}"/>`,
            )
            .join(""),
        )
        .join("");
      return `<svg class="penPet" aria-label="${breeds[i]}" viewBox="0 0 9 8" shape-rendering="crispEdges" style="left:${81 + j * 5.3}%;top:${55 + (j % 2) * 8}%">${pixels}</svg>`;
    })
    .join("");
}
export function penPage(s: State, key: string, n: number) {
  tend(s, key, n);
  const count = s.penned.filter(Boolean).length;
  return (
    `<h3>灵兽园 · ${count}/${s.houseTier}</h3><p>安置不影响随行。照料 90 秒后领取灵砂 2，资质 +1，最高 100。请先领取再迁出。</p>${yardLink("beasts", "前往灵兽苑孵化")}` +
    breeds
      .map((name, i) => {
        if (!s.aptitude[i]) return "";
        const slot = s.penned.indexOf(i + 1),
          due = s.careDue[slot],
          left = secondsLeft(due, s.elapsedTicks);
        const buttons =
          slot < 0
            ? command("yardPenAdd", i, "安置", count < s.houseTier)
            : due
              ? command("yardPenTake", i, left ? left + " 秒" : "领取", !left)
              : command(
                  "yardPenFeed",
                  i,
                  "照料 · 4 草 80 铜",
                  s.herbs >= 4 && s.gold >= 80,
                ) + command("yardPenRemove", i, "迁出");
        return `<article>${name} · 资质 ${s.aptitude[i]}${slot >= 0 ? " · 园中" : ""}<div class="actions">${buttons}</div></article>`;
      })
      .join("")
  );
}
