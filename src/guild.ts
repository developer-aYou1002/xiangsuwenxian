import { negotiate } from "./envoys.ts";
import { campaignAction } from "./campaign.ts";
import { govern } from "./fiefs.ts";
import { drill, school } from "./regiment.ts";
import { council } from "./council.ts";
import { defend, wardPanel } from "./mountain.ts";
import { tend, production } from "./garden.ts";
import type { State } from "./world.ts";
let page = 0;
const six = (): number[] => Array(6).fill(0);
export const guild = () => ({
  house: "",
  hall: 0,
  renown: 0,
  followers: 0,
  assignment: six(),
  assignUntil: six(),
  trainingDays: six(),
});
const names = ["陆芽", "许砚", "方潮", "柳絮", "云澈", "温棠"];
const posts = ["药谷", "矿脉", "商路"];
const yields = ["药草", "玄铁", "铜钱"];
const spans = [30, 60, 90];
const base = [6, 5, 240];
const legal = (name: string) => /^[\p{Script=Han}a-zA-Z0-9]{2,8}$/u.test(name);
const capacity = (s: State) => (s.hall ? Math.min(6, s.hall + 1) : 0);
export function validGuild(s: State) {
  return (
    s.hall <= 5 &&
    s.followers <= capacity(s) &&
    (s.hall ? legal(s.house) && !!s.unlocked : !s.house && !s.renown) &&
    s.assignment.every((v, i) => {
      const end = s.assignUntil[i];
      return (
        v <= 3 &&
        s.trainingDays[i] <= 9 &&
        (i < s.followers || (!v && !s.trainingDays[i])) &&
        (v ? end > 0 && end <= s.elapsedTicks + spans[v - 1] * 10 : !end)
      );
    })
  );
}
const cost = (s: State) => 80 * (s.followers + 1);
const price = (s: State) => 300 * s.hall;
const need = (s: State) => 3 * s.hall;
function income(s: State, i: number, j: number) {
  return (
    (base[j] + s.trainingDays[i] * (j === 2 ? 20 : 1)) * (i % 3 === j ? 2 : 1)
  );
}
export function manageGuild(s: State, action: string, i: number, name = "") {
  if (
    action === "found" &&
    !s.hall &&
    legal(name) &&
    s.unlocked &&
    s.gold >= 300
  ) {
    s.gold -= 300;
    page = 0;
    s.house = name;
    s.hall = 1;
    return true;
  }
  if (!s.hall) return false;
  if (action === "facility" && [0, 1, 2, 3, 4, 5].includes(i)) {
    if (s.marchOn && i !== 3) return false;
    page = i;
    return true;
  }
  if (negotiate(s, action, i) || campaignAction(s, action, i)) return true;
  if (
    s.marchOn &&
    [
      "branch",
      "drill",
      "send",
      "recall",
      "report",
      "recruit",
      "guardHill",
      "settle",
    ].includes(action)
  )
    return false;
  if (
    govern(s, action, i) ||
    drill(s, action, i) ||
    defend(s, action, i) ||
    tend(s, action, i)
  )
    return true;
  if (
    action === "expand" &&
    s.hall < 5 &&
    s.renown >= need(s) &&
    s.gold >= price(s)
  ) {
    s.gold -= price(s);
    s.hall++;
    return true;
  }
  if (action === "recruit" && s.followers < capacity(s) && s.gold >= cost(s)) {
    s.gold -= cost(s);
    s.followers++;
    return true;
  }
  if (!Number.isInteger(i) || i < 0) return false;
  if (action === "send") {
    const id = Math.floor(i / 3),
      post = i % 3;
    if (id >= s.followers || s.assignment[id]) return false;
    s.assignment[id] = 1 + post;
    s.assignUntil[id] = s.elapsedTicks + spans[post] * 10;
    return true;
  }
  if (i >= s.followers || !s.assignment[i]) return false;
  if (action === "report" && s.elapsedTicks >= s.assignUntil[i]) {
    const j = s.assignment[i] - 1,
      v = income(s, i, j);
    if (!j) s.herbs += v;
    else if (j === 1) s.ore += v;
    else s.gold += v;
    s.trainingDays[i] = Math.min(9, s.trainingDays[i] + 1);
    s.renown += j + 1;
  } else if (action !== "recall" || s.elapsedTicks >= s.assignUntil[i])
    return false;
  s.assignment[i] = s.assignUntil[i] = 0;
  return true;
}
export function guildButton(
  key: string,
  i: number,
  title: string,
  enabled = true,
) {
  return `<button data-do="hall" data-act="${key}" data-i="${i}" ${enabled ? "" : "disabled"}>${title}</button>`;
}
const ranks = ["", "草庐", "山堂", "灵府", "仙宫", "洞天"];
export function hallPanel(s: State) {
  if (!s.hall)
    return `<h2>开宗立派</h2><div class="estate"></div><p>通过第一关后，花 300 铜建立自己的宗门。已拜师的武馆与现有道友不受影响。当前 ${s.gold} 铜。</p>
 <label>宗门名 <input id="houseName" maxlength="8" value="青岚宗"></label>
 <p id="naming">输入 2～8 个汉字、英文字母或数字。</p>${guildButton("found", 0, "立宗", !!s.unlocked && s.gold >= 300)}`;
  if (s.marchOn) page = 3;
  const header = `<h2>${s.house} · ${ranks[s.hall]}</h2>${page < 3 ? '<div class="estate"></div>' : ""}
 <p>铜钱 ${s.gold} · 声望 ${s.renown} · 弟子 ${s.followers}/${capacity(s)}${s.paused ? " · 已暂停" : ""}</p>
 <div class="actions">${guildButton("facility", 0, "弟子", !s.marchOn && page !== 0)}${guildButton("facility", 1, "灵田炼丹", !s.marchOn && page !== 1)}${guildButton("facility", 2, "护山阵", !s.marchOn && page !== 2)}${guildButton("facility", 3, "宗门战争", page !== 3)}</div>`;
  if (page >= 3) return header + council(s, page);
  if (page === 2) return header + wardPanel(s);
  if (page === 1) return header + production(s);
  return (
    header +
    `<div class="actions">${guildButton("expand", 0, s.hall === 5 ? "大殿已满级" : "扩建 · " + price(s) + " 铜，需声望 " + need(s), s.hall < 5 && s.renown >= need(s) && s.gold >= price(s))}${guildButton("recruit", 0, s.followers === capacity(s) ? "满员" : "招募 · " + cost(s) + " 铜", s.followers < capacity(s) && s.gold >= cost(s))}</div>
 <p>每次交差增加 1～3 声望，熟练上限 9，擅长的路线产量翻倍。扩建大殿增加名额与修习上限。每 3 熟练额外算 1 阶。锐士增攻、盾卫增甲、工匠兼顾攻防。差遣时不参战，守山时不能修习或转职。</p>
 ${names
   .slice(0, s.followers)
   .map((n, i) => {
     const j = s.assignment[i] - 1,
       t = Math.max(0, Math.ceil((s.assignUntil[i] - s.elapsedTicks) / 10));
     return `<article><b>${n}</b> · 熟练 ${s.trainingDays[i]} · 擅长${posts[i % 3]}${school(s, i)}
 ${j < 0 ? "" : `<p>${posts[j]} · ${yields[j]} +${income(s, i, j)} · ${t ? t + " 秒" : "已归来"}</p>`}
 <div class="actions">${j < 0 ? posts.map((post, k) => guildButton("send", 3 * i + k, post + " " + spans[k] + "秒 · " + income(s, i, k) + yields[k])).join("") : guildButton(t ? "recall" : "report", i, t ? "提前召回 · 无收益" : "领取")}</div></article>`;
   })
   .join("")}`
  );
}
