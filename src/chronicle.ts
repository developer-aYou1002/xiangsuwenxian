import { cyclePage } from "./cycles.ts";
import { raidPage } from "./invasion.ts";
import { notices, collectBounty } from "./bounties.ts";
import { badges, wearHonor } from "./honors.ts";
import { gallery, award } from "./merits.ts";
import { standings } from "./boards.ts";
import { raidGate, climb, travel, type State } from "./world.ts";
import { gateName } from "./spire.ts";
import { lords } from "./landlords.ts";
export function control(key: string, i: number, label: string, on = true) {
  return `<button data-do="extra" data-key="${key}" data-i="${i}" ${on ? "" : "disabled"}>${label}</button>`;
}
const pages = [
  ["chronicle", "无尽塔"],
  ["bookP8Ranks", "榜单"],
  ["bookP8Goals", "成就"],
  ["bookP8Honors", "称号"],
  ["bookP8Daily", "每日悬赏"],
  ["bookP8Raid", "世界首领"],
  ["bookP8Rebirth", "飞升轮回"],
];
function tabs(key: string) {
  return (
    '<h2>问仙录</h2><div class="actions">' +
    pages
      .map(
        ([k, n]) =>
          `<button data-do="extra" data-key="${k}" data-section="${k}" ${key === k ? "disabled" : ""}>${n}</button>`,
      )
      .join("") +
    "</div>"
  );
}
export function chronicle(s: State, key: string, i: number) {
  if (key === "bookP8Rebirth") return tabs(key) + cyclePage(s);
  if (key === "bookP8RaidGo" && raidGate(s)) return "";
  if (key === "bookP8Raid" || key === "bookP8RaidGo")
    return tabs("bookP8Raid") + raidPage(s);
  if (key === "bookP8Daily" || key === "bookP8Pay") {
    if (key === "bookP8Pay") collectBounty(s, i);
    return tabs("bookP8Daily") + notices(s);
  }
  if (key === "bookP8Honors" || key === "bookP8Wear") {
    if (key === "bookP8Wear") wearHonor(s, i);
    return tabs("bookP8Honors") + badges(s);
  }
  if (key === "bookP8Goals" || key === "bookP8Award") {
    if (key === "bookP8Award") award(s, i);
    return tabs("bookP8Goals") + gallery(s);
  }
  if (key === "bookP8Ranks") return tabs(key) + standings(s);
  if (key === "bookClimb" && climb(s)) return "";
  if (key === "bookLeave" && s.climbing && travel(s, s.stage)) return "";
  if (key === "bookChain") s.chainTower = !s.chainTower;
  const gate = Math.floor(s.peak / 10);
  return (
    tabs("chronicle") +
    `
 <article><b>无尽塔 · 已过 ${s.peak} 层</b><p>主线通关后开放，独立于洛水城十层试炼塔。逐层增强，失败或离塔保留进度。连战会持续到失败，离线也可推进。</p>
 <p>第 ${gate * 10 + 10} 层 · ${lords[gate % 10][0]} · ${gateName(s.peak)}。反击时${["获得剩余气血 5% 的盾", "伤害提高 35%", "扣除 25 内力"][gate % 3]}。守关层获 30 灵砂，普通层获 3 灵砂。</p>
 <div class="actions">${s.climbing ? control("bookLeave", 0, "离塔", !s.trial) : control("bookClimb", 0, s.clears ? "挑战第 " + (s.peak + 1) + " 层" : "通关主线解锁", !!s.clears && !s.mode && !s.trial && !s.region && !s.venture)}${control("bookChain", 0, s.chainTower ? "连战 ✓" : "单层挑战")}</div></article>`
  );
}
