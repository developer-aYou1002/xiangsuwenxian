import type { State } from "./world.ts";
import { until } from "./climate.ts";
export const peddler = () => ({ visitStamp: 0, purchases: [0, 0, 0] });
const cycle = (s: State) => Math.floor(s.elapsedTicks / 1200) + 1;
const present = (s: State) => s.elapsedTicks % 1200 < 600;
const offers = [
  ["灵木", "timber", 6, 270],
  ["玄铁", "ore", 8, 320],
  ["灵砂", "dust", 10, 420],
  ["药草", "herbs", 10, 300],
  ["灵玉", "jade", 2, 750],
] as const;
const goods = (visit: number, i: number) =>
  offers[(visit - 1 + i) % offers.length];
export const validPeddler = (s: State) =>
  s.visitStamp <= cycle(s) &&
  s.purchases.every((n) => n <= 1) &&
  !!s.visitStamp === s.purchases.some(Boolean);
const sold = (s: State, i: number) =>
  s.visitStamp === cycle(s) && s.purchases[i] === 1;
export function trade(s: State, code: number) {
  if (
    !Number.isSafeInteger(code) ||
    !present(s) ||
    Math.floor(code / 3) !== cycle(s)
  )
    return false;
  const i = code % 3,
    [, stock, n, cost] = goods(cycle(s), i);
  if (sold(s, i) || s.gold < cost) return false;
  if (s.visitStamp !== cycle(s)) {
    s.purchases.fill(0);
    s.visitStamp = cycle(s);
  }
  s.gold -= cost;
  s[stock] += n;
  s.purchases[i] = 1;
  return true;
}
export function stall(s: State) {
  const visit = cycle(s),
    here = present(s);
  return (
    `<article><b>云游商人 · ${here ? "停驻" : "赶路中"}</b><p>${until(s, 600)} 秒后${here ? "离开" : "到访"} · 每两分钟到访，停留一分钟，每种限购一次。</p><p>铜钱 ${s.gold} · ${here ? "本次货物" : "下次预告"}</p></article>` +
    [0, 1, 2]
      .map((i) => {
        const [name, stock, n, price] = goods(here ? visit : visit + 1, i);
        const taken = here && sold(s, i);
        return `<article><b>${name} ×${n}</b><p>现有 ${s[stock]} · 售价 ${price} 铜</p>
<button data-do="extra" data-key="lifeBuy" data-i="${visit * 3 + i}" ${!here || taken || s.gold < price ? "disabled" : ""}>${!here ? "尚未到访" : taken ? "售罄" : s.gold < price ? "铜钱不足" : "买入"}</button></article>`;
      })
      .join("")
  );
}
