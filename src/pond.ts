import type { State } from "./world.ts";
import { species } from "./pastime.ts";
import { command, sprite, secondsLeft, yardLink } from "./yardUI.ts";
export const pond = () => ({ stocked: [0, 0, 0], feedDue: [0, 0, 0] });
const period = 600;
export const validPond = (s: State) =>
  s.stocked.every((id, j) =>
    !id
      ? !s.feedDue[j]
      : id <= 10 && j < s.houseTier && s.feedDue[j] <= s.elapsedTicks + period,
  ) &&
  s.fish.every(
    (n, i) => n + s.stocked.filter((id) => id === i + 1).length <= s.caught[i],
  );
const freePool = (s: State) => s.stocked.slice(0, s.houseTier).indexOf(0);
export function fishFarm(s: State, key: string, i: number) {
  if (!Number.isInteger(i) || i < 0) return false;
  if (key === "yardPondStock") {
    const slot = freePool(s);
    if (slot < 0 || !s.fish[i]) return false;
    s.fish[i]--;
    s.stocked[slot] = i + 1;
    return true;
  }
  const id = s.stocked[i];
  if (!id) return false;
  if (key === "yardPondReturn" && !s.feedDue[i]) {
    s.fish[id - 1]++;
    s.stocked[i] = 0;
    return true;
  }
  if (key === "yardPondFeed" && !s.feedDue[i] && s.herbs >= 2) {
    s.herbs -= 2;
    s.feedDue[i] = s.elapsedTicks + period;
    return true;
  }
  if (
    key === "yardPondTake" &&
    s.feedDue[i] &&
    s.feedDue[i] <= s.elapsedTicks
  ) {
    s.gold += 50 + id * 10;
    s.dust += id;
    s.feedDue[i] = 0;
    return true;
  }
  return false;
}
export function shoal(s: State) {
  return s.stocked
    .map((id, i) =>
      id ? sprite(id - 1, "swim swim" + i, 15 + i * 4, 67 + i * 5) : "",
    )
    .join("");
}
export function pondPage(s: State) {
  return `<h3>映月塘 · ${s.stocked.filter(Boolean).length}/${s.houseTier}</h3><p>从十地渔获中放养。投喂后 60 秒可收铜钱与灵砂。鱼会留在塘中，闲时可捞回。每次扩建多养一条。</p>
 ${s.stocked
   .map((id, j) => {
     if (!id) return "";
     const wait = secondsLeft(s.feedDue[j], s.elapsedTicks);
     return `<article><b>${species[id - 1]} · ${50 + id * 10} 铜 ${id} 灵砂</b><div class="actions">${s.feedDue[j] ? command("yardPondTake", j, wait ? wait + " 秒后收取" : "收取", !wait) : command("yardPondFeed", j, "投喂 · 2 草", s.herbs >= 2) + command("yardPondReturn", j, "捞回")}</div></article>`;
   })
   .join("")}
 <div class="actions">${s.fish.map((n, k) => (n ? command("yardPondStock", k, "放养 " + species[k] + " ×1（持有 " + n + "）", freePool(s) >= 0) : "")).join("")}${yardLink("life", "去山河志垂钓")}</div>`;
}
