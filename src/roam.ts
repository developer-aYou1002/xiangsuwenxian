import { peoplePage, visitors } from "./wayfarers.ts";
import { foragePage } from "./forage.ts";
import { salePage } from "./auction.ts";
import { findsPage } from "./finds.ts";
import { frontierPage } from "./frontier.ts";
import { lands, openLand } from "./atlas.ts";
import type { State } from "./world.ts";
export const roam = () => ({ landing: 0, depart: 0, arrive: 0 });
export const signs = [
  "兽潮妖王",
  "灵气复苏",
  "异宝现世",
  "古代遗迹",
  "魔道入侵",
  "云市拍卖",
  "山野丰收",
  "天降陨石",
  "宗门求援",
  "游商集会",
];
export const season = (s: State) => 1 + Math.floor(s.elapsedTicks / 900);
export const sign = (s: State, j: number) => (season(s) - 1 + j) % 10;
export const remaining = (s: State) => 900 - (s.elapsedTicks % 900);
export const flying = (s: State) => s.arrive > s.elapsedTicks;
const duration = (a: number, b: number) => 20 + Math.abs(b - a) * 10;
export const validRoam = (s: State) =>
  openLand(s, s.landing) &&
  openLand(s, s.depart) &&
  (!s.arrive
    ? s.depart === s.landing
    : s.landing !== s.depart &&
      s.arrive <= s.elapsedTicks + duration(s.depart, s.landing));
export function fly(s: State, j: number) {
  if (!openLand(s, j) || flying(s) || s.landing === j) return false;
  s.depart = s.landing;
  s.landing = j;
  s.arrive = s.elapsedTicks + duration(s.depart, j);
  return true;
}
export const here = (s: State, j: number) =>
  openLand(s, j) && !flying(s) && s.landing === j;
export function action(
  s: State,
  j: number,
  key: string,
  label: string,
  on = true,
) {
  return `<button data-do="extra" data-key="lifeRoam${j}-${key}" data-i="${season(s)}" ${on ? "" : "disabled"}>${label}</button>`;
}
const pt = (j: number) => [
  [25, 75, 75, 25][j % 4],
  10 + Math.floor(j / 2) * 20,
];
function marker(s: State) {
  const p =
    1 - Math.max(0, s.arrive - s.elapsedTicks) / duration(s.depart, s.landing);
  const [x, y] = pt(s.depart),
    [u, v] = pt(s.landing);
  return `<svg viewBox="0 0 100 100" preserveAspectRatio="none" style="z-index:2;pointer-events:none"><path d="M25 10H75V30H25V50H75V70H25V90H75" stroke="#ffe1a2" stroke-opacity=".4" stroke-width=".55" stroke-dasharray="2 1" fill="none"/>
${flying(s) ? '<path stroke="#88fff2" stroke-width="1" d="M' + x + " " + y + " L" + u + " " + v + '"/>' : ""}
<g transform="translate(${x + (u - x) * p} ${y + (v - y) * p - 7})"><path fill="#9ff8ff" stroke="#13434b" stroke-width=".5" d="M-9 0H4V-1L9 1L4 3V2H-9Z"/><path fill="#fdd883" d="M-5 -2H-3V4H-5Z"/><path fill="#204051" d="M-1 0V-5H2V0Z"/></g></svg>`;
}
export function journeyPage(s: State, key: string, stamp = 0) {
  const [place, requested = ""] = key.slice(8).split("-"),
    j = Number(place);
  if (!Number.isInteger(j) || !lands[j]) return "";
  const cmd = stamp === season(s) ? requested : "";
  if (cmd === "fly") fly(s, j);
  const local = here(s, j),
    k = sign(s, j);
  return `<h2>御剑游历</h2><div class="actions"><button data-do="extra" data-key="atlas" data-section="atlas" data-i="0">返回十地</button></div>
<p>${flying(s) ? "飞往 " + lands[s.landing] + " · " + Math.ceil((s.arrive - s.elapsedTicks) / 10) + " 秒" : "驻足 " + lands[s.landing]}　${s.paused ? "已暂停" : "行历中"} · ${Math.ceil(remaining(s) / 10)} 秒后轮换</p>
<section class="atlas roaming">${marker(s)}${lands.map((name, n) => `<button data-do="extra" data-section="lifeRoam${n}" data-key="lifeRoam${n}" class="${j === n ? "chosen" : openLand(s, n) ? "" : "locked"}" style="grid-row:${1 + Math.floor(n / 2)};grid-column:${[1, 2, 2, 1][n % 4]}">${openLand(s, n) ? (n === s.landing && !flying(s) ? "◆ " : "") : "锁 "}${name}${visitors(s, n) ? " ●" : ""}<br><small>${signs[sign(s, n)]}</small></button>`).join("")}</section>
<article><b>${lands[j]} · ${signs[k]}</b><p>下一轮 · ${signs[(k + 1) % 10]}</p>
${local ? "" : !openLand(s, j) ? "先平定" + lands[j - 1] : action(s, j, "fly", "御剑前往 · " + duration(s.landing, j) / 10 + " 秒", !flying(s))}
${frontierPage(s, j, cmd)}${findsPage(s, j, cmd)}${salePage(s, j, cmd)}${foragePage(s, j, cmd)}</article>${peoplePage(s, j, cmd)}<p>每 90 秒轮换。暂停冻结，离线继续。御剑独立于当前战斗，抵达后可参与当地事件。</p>`;
}
