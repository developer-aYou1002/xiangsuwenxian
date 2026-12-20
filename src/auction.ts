import type { State } from "./world.ts";
import { action, season, here, sign } from "./roam.ts";
import { openLand } from "./atlas.ts";
export const auction = () => ({
  bidRound: 0,
  escrow: 0,
  lastSale: 0,
  lastPrice: 0,
});
const lots = [
  ["玄晶", "blackOre", 5],
  ["灵砂", "dust", 36],
  ["灵玉", "jade", 4],
] as const;
const lot = (round: number) => lots[(round - 1) % lots.length];
const rival = (round: number, elapsed = 899) =>
  300 + 100 * Math.min(3 + (round % 5), Math.floor(elapsed / 120));
const allowed = (s: State, n: number) =>
  n > 0 && n <= season(s) && openLand(s, (((6 - n) % 10) + 10) % 10);
const price = (n: number) => n >= 400 && n <= 1600 && n % 100 === 0;
export const validAuction = (s: State) =>
  (s.bidRound
    ? s.bidRound === season(s) && allowed(s, s.bidRound) && price(s.escrow)
    : !s.escrow) &&
  (s.lastSale
    ? allowed(s, s.lastSale) && s.lastSale < season(s) && price(s.lastPrice)
    : !s.lastPrice);
export function bid(s: State, j: number, n: number) {
  const cost = n - s.escrow;
  if (
    !here(s, j) ||
    sign(s, j) !== 5 ||
    !price(n) ||
    cost <= 0 ||
    cost > s.gold ||
    n <= rival(season(s), s.elapsedTicks % 900)
  )
    return false;
  s.gold -= cost;
  s.escrow = n;
  s.bidRound = season(s);
  return true;
}
// 在最后一个逻辑步结算，不把退款记作刷怪收入。
export function closeLot(s: State) {
  if (!s.bidRound || s.elapsedTicks % 900 !== 899) return;
  const [, resource, n] = lot(s.bidRound);
  if (s.escrow > rival(s.bidRound)) s[resource] += n;
  else s.gold += s.escrow;
  s.lastSale = s.bidRound;
  s.lastPrice = s.escrow;
  s.bidRound = s.escrow = 0;
}
const label = (n: number) => lot(n)[0] + " ×" + lot(n)[2];
export function salePage(s: State, j: number, cmd: string) {
  if (/^bid\d+$/.test(cmd)) bid(s, j, Number(cmd.slice(3)));
  const last = s.lastSale
    ? "<p>上次竞拍 · " +
      label(s.lastSale) +
      (s.lastPrice > rival(s.lastSale)
        ? " 已得标 · 花费 "
        : " 未得标 · 已退 ") +
      s.lastPrice +
      " 铜</p>"
    : "";
  if (sign(s, j) !== 5)
    return last + (s.escrow ? "<p>竞拍中 · 暂扣 " + s.escrow + " 铜</p>" : "");
  const opponent = rival(season(s), s.elapsedTicks % 900),
    top = Math.max(s.escrow, opponent);
  return `<p>拍品 · ${label(season(s))}　铜钱 ${s.gold}</p>
<p>本地竞买人陆掌柜出价 ${opponent} 铜 · 你的出价 ${s.escrow} 铜。每 12 秒可能加价，同价归掌柜。轮换时自动交割，未得标全退。</p>
<div class="actions">${[100, 300]
    .filter((n) => top + n <= 1600)
    .map((n) =>
      action(
        s,
        j,
        "bid" + (top + n),
        "出价 " + (top + n) + " · 暂扣 " + (top + n - s.escrow),
        here(s, j) && s.gold >= top + n - s.escrow,
      ),
    )
    .join("")}</div>${last}`;
}
