import type { State } from "./world.ts";
import { here, action, season, sign, remaining } from "./roam.ts";
import { openLand } from "./atlas.ts";
export const forage = () => ({
  cropRound: 0,
  cropChoice: 0,
  cropDue: 0,
  meteorStamp: 0,
  cores: 0,
});
const crops = [
  ["药草", "herbs", 24],
  ["灵木", "timber", 12],
  ["玄铁", "ore", 16],
] as const;
export const validForage = (s: State) =>
  s.meteorStamp <= season(s) &&
  s.cores <= s.meteorStamp &&
  (s.cropRound
    ? s.cropRound <= season(s) &&
      openLand(s, (((7 - s.cropRound) % 10) + 10) % 10) &&
      s.cropChoice >= 1 &&
      s.cropChoice <= 3 &&
      (!s.cropDue ||
        (s.cropRound === season(s) &&
          s.cropDue > s.elapsedTicks &&
          s.cropDue <= Math.min(s.elapsedTicks + 120, 900 * s.cropRound)))
    : !s.cropDue && !s.cropChoice);
export function gather(s: State, j: number, i: number) {
  if (
    !here(s, j) ||
    sign(s, j) !== 6 ||
    s.cropRound === season(s) ||
    remaining(s) < 120 ||
    !Number.isInteger(i) ||
    !crops[i]
  )
    return false;
  s.cropRound = season(s);
  s.cropChoice = i + 1;
  s.cropDue = s.elapsedTicks + 120;
  return true;
}
export function harvest(s: State) {
  if (s.cropDue !== s.elapsedTicks + 1) return;
  const [, item, n] = crops[s.cropChoice - 1];
  s[item] += n;
  s.cropDue = 0;
}
export function mine(s: State, j: number, core: boolean) {
  if (!here(s, j) || sign(s, j) !== 7 || s.meteorStamp === season(s))
    return false;
  if (core) {
    if (remaining(s) <= 350 || s.ore < 8) return false;
    s.ore -= 8;
    s.cores++;
    s.blackOre += 4;
  } else s.ore += 14;
  s.meteorStamp = season(s);
  return true;
}
export function foragePage(s: State, j: number, cmd: string) {
  if (/^pick[012]$/.test(cmd)) gather(s, j, Number(cmd[4]));
  if (cmd === "core" || cmd === "chips") mine(s, j, cmd === "core");
  const progress = s.cropDue
    ? "<p>采集中 · " +
      Math.ceil((s.cropDue - s.elapsedTicks) / 10) +
      " 秒后入库</p>"
    : "";
  if (sign(s, j) === 6) {
    const [name, , n] = crops[s.cropChoice - 1] || [];
    if (s.cropRound === season(s))
      return progress || "已入库 · " + name + " +" + n;
    return (
      "<p>选一处富集地，委托当地采集 12 秒，离开后仍可收获。" +
      (remaining(s) < 120 ? "本轮时间不足。" : "") +
      "</p>" +
      '<div class="actions">' +
      crops
        .map(([v, , qty], i) =>
          action(
            s,
            j,
            "pick" + i,
            v + " +" + qty,
            here(s, j) && remaining(s) >= 120,
          ),
        )
        .join("") +
      "</div>"
    );
  }
  if (sign(s, j) !== 7) return progress;
  const left = remaining(s) - 350;
  return (
    progress +
    "<p>流星坠谷 · 已获星核 " +
    s.cores +
    " 次。" +
    (s.meteorStamp === season(s)
      ? "已采掘。"
      : left > 0
        ? "矿队将在 " + Math.ceil(left / 10) + " 秒后带走星核。"
        : "矿队已取星核，可收余矿。") +
    "</p>" +
    (s.meteorStamp === season(s)
      ? ""
      : '<div class="actions">' +
        action(
          s,
          j,
          "core",
          "破壳 · 用 8 铁换 4 玄晶",
          here(s, j) && left > 0 && s.ore >= 8,
        ) +
        action(s, j, "chips", "采余矿 · 玄铁 +14", here(s, j)) +
        "</div>")
  );
}
