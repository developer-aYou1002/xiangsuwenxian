import type { State } from "./world.ts";
import { control, header } from "./crossUI.ts";
import { halls } from "./court.ts";
export const divine = () => ({ divinity: [0, 0, 0, 0], godArm: 0 });
export const relicNames = ["逐月弓", "太清镜", "紫微钟", "开天斧"];
const effects = [
  "每三击追加攻击的 80%",
  "全队反击承伤降低 6%",
  "每击向侧翼追加攻击的 45%",
  "主角对首领主击增伤 12%",
];
export const validDivine = (s: State) =>
  s.godArm <= 4 &&
  (!s.godArm || !!s.divinity[s.godArm - 1]) &&
  s.divinity.every((v, i) => !v || (v <= 3 && !!s.thrones[i]));
export const blessingOf = (s: State, i: number) =>
  s.godArm === i + 1 ? s.divinity[i] : 0;
export const arrow = (s: State, atk: number) =>
  s.turn % 3 === 0 ? Math.ceil(atk * blessingOf(s, 0) * 0.8) : 0;
export const mirror = (s: State, damage: number) =>
  Math.ceil((damage * (100 - blessingOf(s, 1) * 6)) / 100);
function ready(s: State, i: number) {
  const n = s.divinity[i] + 1;
  return (
    Number.isInteger(i) &&
    !!s.thrones[i] &&
    s.level === 8 &&
    n <= 3 &&
    s.heartstones >= n &&
    s.essence >= n * 5
  );
}
export function castRelic(s: State, i: number) {
  if (!ready(s, i)) return false;
  const n = ++s.divinity[i];
  s.heartstones -= n;
  s.essence -= 5 * n;
  if (!s.godArm) s.godArm = i + 1;
  return true;
}
export function divinePage(s: State, key: string, i: number) {
  if (key === "crossDivineForge") castRelic(s, i);
  if (key === "crossDivineWear" && Number.isInteger(i) && s.divinity[i])
    s.godArm = s.godArm === i + 1 ? 0 : i + 1;
  return (
    header("神器阁", s.essence) +
    `<p>神髓 ${s.heartstones} · 击败对应宫主后可铸造。神器有独立佩戴位，每阶获得一份效果，任意切换。</p>` +
    relicNames
      .map((name, j) => {
        const n = s.divinity[j] + 1;
        return `<article><b>${name} · ${n - 1}/3</b><p>${halls[j]} · ${effects[j]}</p><div class="actions">
${control("DivineForge", j, !s.thrones[j] ? "待破仙宫" : n > 3 ? "圆满" : (n === 1 ? "铸造" : "升阶") + " · " + n + " 髓 " + 5 * n + " 界源", ready(s, j))}
${control("DivineWear", j, s.godArm === j + 1 ? "已佩戴 · 卸下" : "佩戴", n > 1)}</div></article>`;
      })
      .join("")
  );
}
