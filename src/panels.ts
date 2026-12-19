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
  if (key === "wear") choose(s, i);
  return wardrobe(s);
}
