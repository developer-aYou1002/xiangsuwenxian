import { alliance, pactButtons } from "./pact.ts";
import type { State } from "./world.ts";
import { rivals } from "./fiefs.ts";
import { guildButton as button } from "./guild.ts";
export const envoys = () => ({
  relations: [2, 2, 2, 2],
  peaceUntil: [0, 0, 0, 0],
});
export const truce = (s: State, k: number) => s.peaceUntil[k] > s.elapsedTicks;
export const validEnvoys = (s: State) =>
  s.relations.every(
    (v, k) =>
      v <= 5 &&
      s.peaceUntil[k] <= s.elapsedTicks + 1800 &&
      (!!s.hall || (v === 2 && !s.peaceUntil[k])) &&
      (!truce(s, k) || (!s.counterAt[k + 2] && s.marchOn !== k + 2)),
  );
export function negotiate(s: State, key: string, k: number) {
  if (!Number.isInteger(k) || k < 0 || k >= 4 || !s.hall || s.marchOn)
    return false;
  if (alliance(s, key, k)) return true;
  if (key === "giftHouse" && s.gold >= 150 && s.relations[k] < 5) {
    s.gold -= 150;
    s.relations[k]++;
    return true;
  }
  if (key === "treaty" && s.gold >= 300 && !truce(s, k) && s.relations[k] < 2) {
    s.gold -= 300;
    s.relations[k] = 2;
    s.peaceUntil[k] = s.elapsedTicks + 1800;
    if (s.counterAt[k + 2]) {
      s.counterAt[k + 2] = 0;
      s.counterResult[k + 2] = 3;
    }
    return true;
  }
  return false;
}
const moods = ["死敌", "交恶", "中立", "友善", "亲善", "至交"];
export function embassy(s: State) {
  return `<h3>使节堂</h3><p>出征时关系下降两级。赠礼提升一级。交恶时可议和，恢复中立、取消该宗反攻，双方 180 秒内不得进攻。至交可结一盟，盟城可以借道，不能攻打。出征中不能交涉。</p>
 ${rivals
   .map((name, k) => {
     const v = s.relations[k];
     return `<article><b>${name} · ${moods[v]} ${v}/5</b>${truce(s, k) ? " · 停战 " + Math.ceil((s.peaceUntil[k] - s.elapsedTicks) / 10) + " 秒" : ""}
 <div class="actions">${button("giftHouse", k, "赠礼 · 150 铜", !s.marchOn && v < 5 && s.gold >= 150)}
 ${v < 2 ? button("treaty", k, "议和 · 300 铜", !s.marchOn && !truce(s, k) && s.gold >= 300) : ""}</div>${pactButtons(s, k)}</article>`;
   })
   .join("")}`;
}
