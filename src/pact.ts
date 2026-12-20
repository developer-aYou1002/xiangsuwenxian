import type { State } from "./world.ts";
import { guildButton as button } from "./guild.ts";
import { rivals } from "./fiefs.ts";
export const pact = () => ({ allyHouse: 0, tributeSince: 0 });
export const validPact = (s: State) =>
  s.allyHouse
    ? !!s.hall &&
      s.allyHouse <= 4 &&
      s.relations[s.allyHouse - 1] === 5 &&
      s.tributeSince <= s.elapsedTicks &&
      s.marchOn !== s.allyHouse + 1 &&
      !s.counterAt[s.allyHouse + 1]
    : !s.tributeSince;
const support = [
  [0, 0],
  [4, 4],
  [2, 10],
  [7, 2],
  [5, 6],
];
export const aid = (s: State) => support[s.allyHouse];
const shipment = (s: State) =>
  Math.min(4, Math.floor((s.elapsedTicks - s.tributeSince) / 1200));
export function alliance(s: State, key: string, i: number) {
  if (!s.hall || s.marchOn || !Number.isInteger(i) || i < 0 || i >= 4)
    return false;
  if (
    key === "joinPact" &&
    !s.allyHouse &&
    s.relations[i] === 5 &&
    !s.counterAt[i + 2] &&
    s.gold >= 400
  ) {
    s.gold -= 400;
    s.allyHouse = i + 1;
    s.tributeSince = s.elapsedTicks;
    return true;
  }
  if (s.allyHouse !== i + 1) return false;
  if (key === "leavePact") {
    s.allyHouse = s.tributeSince = 0;
    s.relations[i] = 1;
    return true;
  }
  if (key !== "takeAid" || !shipment(s)) return false;
  s.ore += shipment(s) * 3;
  s.herbs += shipment(s) * 5;
  s.tributeSince = s.elapsedTicks - ((s.elapsedTicks - s.tributeSince) % 1200);
  return true;
}
export function pactButtons(s: State, i: number) {
  const [hit, guard] = support[i + 1];
  const label = `援军 · 破城 +${hit}，守备 +${guard}`;
  if (s.allyHouse !== i + 1)
    return s.allyHouse
      ? ""
      : `<p>${label}</p>${button("joinPact", i, s.counterAt[i + 2] ? "反攻未决" : "结盟 · 400 铜", !s.marchOn && s.relations[i] === 5 && !s.counterAt[i + 2] && s.gold >= 400)}`;
  const n = shipment(s);
  return `<p>${label} · 盟友 ${rivals[i]} 每 120 秒送 3 铁 5 草，最多四份。</p>${button("takeAid", i, n ? "接收 " + n + " 份" : Math.ceil((s.tributeSince + 1200 - s.elapsedTicks) / 10) + " 秒后送达", !s.marchOn && !!n)}${button("leavePact", i, "解盟 · 交恶并放弃物资", !s.marchOn)}`;
}
