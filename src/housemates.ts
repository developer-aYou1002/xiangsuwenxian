import type { State } from "./world.ts";
import { command, secondsLeft, yardLink } from "./yardUI.ts";
import { comfort } from "./interior.ts";
import { portrait } from "./portrait.ts";
import { companions } from "./journey.ts";
import { ledger, present } from "./affection.ts";
export const housemates = () => ({ residents: [0, 0, 0], teaUntil: ledger() });
export const validHousemates = (s: State) =>
  s.residents.every(
    (id, i) =>
      !id ||
      (i < s.houseTier && s.residents.indexOf(id) === i && !!s.bond[id - 1]),
  ) &&
  s.teaUntil.every(
    (due, i) => !due || (!!s.warmth[i] && due <= s.elapsedTicks + 1200),
  );
const interval = (s: State) => 120 - 10 * comfort(s);
export function visit(s: State, key: string, i: number) {
  if (!Number.isInteger(i) || !s.bond[i]) return false;
  const slot = s.residents.indexOf(i + 1);
  if (key === "yardGuestIn") {
    const free = s.residents.indexOf(0);
    if (slot >= 0 || free < 0 || free >= s.houseTier || s.jobs[i]) return false;
    s.residents[free] = i + 1;
    return true;
  }
  if (slot < 0) return false;
  if (key === "yardGuestOut") {
    s.residents[slot] = 0;
    return true;
  }
  if (
    key !== "yardGuestTea" ||
    s.jobs[i] ||
    s.teaUntil[i] > s.elapsedTicks ||
    !present(s, i, 1)
  )
    return false;
  s.teaUntil[i] = s.elapsedTicks + interval(s) * 10;
  return true;
}
export function guestArt(s: State) {
  return s.residents
    .map((id, j) =>
      !id || s.jobs[id - 1]
        ? ""
        : `<i title="${companions[id - 1][0]}" class="${portrait(id + 3)}" style="left:${[31, 53, 43][j]}%;top:${[40, 46, 67][j]}%"></i>`,
    )
    .join("");
}
export function guestPage(s: State, key: string, n: number) {
  visit(s, key, n);
  const count = s.residents.filter(Boolean).length;
  return (
    `<h3>道友入住 · ${count}/${s.houseTier}</h3><p>入住不影响上阵。共饮清露茶，亲密 +1，偏爱者 +3。每件已摆家具缩短下次间隔 10 秒，当前 ${interval(s)} 秒。</p><div class="actions">${yardLink("team", "结识道友")}${yardLink("heartList", "情缘簿")}</div>` +
    companions
      .map(([name], i) => {
        if (!s.bond[i]) return "";
        const here = s.residents.includes(i + 1),
          away = s.jobs[i],
          left = secondsLeft(s.teaUntil[i], s.elapsedTicks);
        const tea =
          s.warmth[i] >= 12 ? "亲密已满" : left ? left + " 秒" : "品茶 · 6 草";
        const buttons = here
          ? command(
              "yardGuestTea",
              i,
              tea,
              !away && !left && s.warmth[i] < 12 && s.herbs >= 6,
            ) + command("yardGuestOut", i, "迁出")
          : command("yardGuestIn", i, "邀请入住", !away && count < s.houseTier);
        return `<article><i class="${portrait(i + 4)}"></i>${name}${here ? " · 已入住" : ""}${away ? " · 派遣中" : ""}<p>亲密 ${s.warmth[i]}/12 · 好感 ${s.bond[i]}/5</p><div class="actions">${buttons}</div></article>`;
      })
      .join("")
  );
}
