import {
  activeRun,
  camp,
  setOut,
  takeRoad,
  departButton,
} from "./expedition.ts";
import { usePack } from "./provisions.ts";
import { schedule } from "./season.ts";
import { crossroads, depart, chooseNode } from "./labyrinth.ts";
import { rules, front } from "./fronts.ts";
import { missions, finish } from "./surge.ts";
import type { State } from "./world.ts";
import { available, sizes, summary, surge } from "./surge.ts";
export function choice(key: string, i: number, label: string, ok = true) {
  return `<button data-do="extra" data-key="${key}" data-i="${i}" ${ok ? "" : "disabled"}>${label}</button>`;
}
export function adventures(s: State, key: string, i: number) {
  if (key === "weeklyStart") setOut(s);
  if (activeRun(s) && s.fork && key === "weeklyExit") finish(s, 3);
  if (activeRun(s) && s.fork) {
    if (key === "weeklyUse") usePack(s, i);
    if (key === "weeklyRoad" && takeRoad(s, i)) return "";
    return camp(s);
  }
  if (key === "delve") depart(s);
  if (s.fork) {
    chooseNode(s, key, i);
    return s.fork ? crossroads(s) : "";
  }
  if (key === "front" && front(s, i)) return "";
  if (key === "surge" && surge(s, i)) return "";
  if (key === "orders") s.assist = !s.assist;
  return `<h2>山海试炼</h2><p>${summary(s)}</p>
 <p>${available(s) ? "出发时锁定主角与在队道友攻防，沿用战法难度。离线可推进。" : "请先通过第一关并返回主线，结束其他挑战。"}</p>
 ${choice("orders", 0, s.assist ? "自动施令 ✓" : "手动施令")}
 ${schedule(s)}${departButton(s)}
 <article><b>浮屿秘境 · 已破 ${s.delves} 次</b><p>三岛择路，临时祝福。通关带出道印，每枚永久 +1 攻（最多 20），另得 5 灵砂。现有 ${s.inscriptions} 枚。</p>${choice("delve", 0, "入境", available(s))}</article>
 <article><b>兽潮防守 · 最高 ${s.defended} 只</b><p>每 0.6 秒攻击最近四只，守住青色防线。剑雨扫荡前十四只，寒潮冻结全场约两秒。胜利按数量与难度发放铜钱和灵砂。</p><div class="actions">${sizes.map((n) => choice("surge", n, n + " 只", available(s))).join("")}</div></article>
 ${rules.map((desc, j) => `<article><b>${missions[j + 2]}</b> · ${j ? "已胜 " + s.runs[j] + " 次" : "最高 " + s.endlessBest + " 波"}<p>${desc}</p>${choice("front", j + 2, "挑战", available(s))}</article>`).join("")}`;
}
