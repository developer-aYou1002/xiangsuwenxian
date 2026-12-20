import type { State } from "./world.ts";
const empty = () => [0, 0, 0];
export const bounties = () => ({
  calendar: 0,
  bountyProgress: empty(),
  paid: empty(),
});
export const dayAt = (ms: number) => Math.floor((ms + 28800000) / 86400000);
export function rotate(s: State, ms: number) {
  const day = dayAt(ms);
  if (day <= s.calendar) return;
  s.calendar = day;
  s.bountyProgress = empty();
  s.paid = empty();
}
const requests = [
  ["扫荡敌群", 8],
  ["击败妖物", 25],
  ["击破首领", 3],
  ["战斗获得修为", 150],
  ["主角出手", 30],
  ["战斗铜钱", 500],
] as const;
export const selection = (day: number) => [
  day % 2,
  2 + (Math.floor(day / 2) % 2),
  4 + (Math.floor(day / 3) % 2),
];
export function tally(s: State, gains: number[]) {
  if (!s.calendar) return;
  selection(s.calendar).forEach((k, j) => {
    s.bountyProgress[j] = Math.min(
      requests[k][1],
      s.bountyProgress[j] + gains[k],
    );
  });
}
export const validBounties = (s: State) =>
  selection(s.calendar).every((k, j) => {
    const n = s.bountyProgress[j],
      cap = requests[k][1];
    return (
      n <= cap &&
      (!n || !!s.calendar) &&
      (!s.paid[j] || (s.paid[j] === 1 && n === cap))
    );
  });
export function collectBounty(s: State, j: number) {
  rotate(s, s.time);
  const k = selection(s.calendar)[j];
  if (
    !Number.isInteger(j) ||
    k === undefined ||
    s.paid[j] ||
    s.bountyProgress[j] < requests[k][1]
  )
    return false;
  s.paid[j] = 1;
  s.gold += 200 * (j + 1);
  s.dust += 5 * (j + 1);
  return true;
}
export function notices(s: State) {
  rotate(s, s.time);
  return (
    `<p>${new Date(s.calendar * 86400000).toISOString().slice(0, 10)} · 每日北京时间零点轮换，自动接取。仅统计主线、十地和副本实战，离线推进也计入。请在换日前领取。</p>` +
    selection(s.calendar)
      .map((k, j) => {
        const [name, cap] = requests[k],
          n = s.bountyProgress[j];
        return `<article><b>${name} · ${n}/${cap}</b><p>${(j + 1) * 200} 铜 · ${(j + 1) * 5} 灵砂</p><button data-do="extra" data-key="bookP8Pay" data-i="${j}" ${s.paid[j] || n < cap ? "disabled" : ""}>${s.paid[j] ? "已领取" : n === cap ? "领取" : "进行中"}</button></article>`;
      })
      .join("")
  );
}
