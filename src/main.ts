import { activeRun, withdrawal } from "./expedition.ts";
import { unite, canUnite, transformed, unionLabel } from "./unison.ts";
import { qualityPanel } from "./quality.ts";
import { play, theme, phrase, soundSettings } from "./soundscape.ts";
import {
  portable,
  comparison,
  decode,
  transferPage,
  maxTransfer,
} from "./transfer.ts";
import {
  activeKey,
  slotName,
  slot,
  selected,
  saves,
  reserve,
} from "./slots.ts";
import { preview, batchPage, labels } from "./batch.ts";
import { snapshot, remember, awayPage } from "./away.ts";
import { gather, guide, objective } from "./guide.ts";
import { halls } from "./court.ts";
import { edicts, gates, titleOf } from "./beyond.ts";
import { stance } from "./pressure.ts";
import { skyName } from "./climate.ts";
import { canCycle, gifts, cost } from "./cycles.ts";
const beforeCycle = "wenxian.beforeCycle.1";
import { raidDamage, receipt } from "./invasion.ts";
import { rotate } from "./bounties.ts";
import { epithet } from "./honors.ts";
import { manageGuild, hallPanel } from "./guild.ts";
import { progress, summary, castOrder, finish } from "./surge.ts";
import { lords, foretold } from "./landlords.ts";
import { lands, route } from "./atlas.ts";
import { parry, ready } from "./ordeal.ts";
import { crystals } from "./rites.ts";
import { title } from "./realms.ts";
import { duets } from "./combos.ts";
import { elementNote } from "./elements.ts";
import { modText } from "./affixes.ts";
import { tiers } from "./difficulty.ts";
import { roleSummary } from "./rivals.ts";
import { recovery, techniques, queue, heroInterval } from "./heroSkills.ts";
import "./style.css";
import "./interface.css";
import "./mobile.css";
import "./utility.css";
import "./yard.css";
import { directory, pin, favoritesBar } from "./hub.ts";
import { quickStatus, enableKeys, battleReadout } from "./mobile.ts";
import { setupIcons } from "./icons.ts";
import { setupFullScreen } from "./fullscreen.ts";
setupIcons();
enableKeys();
setupFullScreen(render);
import { report, warning as bossWarning } from "./chiefs.ts";
import { pathsInfo } from "./paths.ts";
import { challenges } from "./town.ts";
import { look, skins } from "./journey.ts";
import { portrait, panel } from "./panels.ts";
import { launch } from "./battle.ts";
import { advance, backup, restore, persist, openSave, key } from "./save.ts";
import * as w from "./world.ts";

const el = (id: string) => document.getElementById(id)!;
const dialog = document.querySelector("dialog")!;
const num = (n: number) => n.toLocaleString("zh-CN");
const text = (id: string, t: string) => {
  if (el(id).textContent !== t) el(id).textContent = t;
};
const logs: string[] = [];
let tab = 0,
  locked = false,
  toastTimer = 0,
  lastSave = 0,
  stamp = "",
  audio: AudioContext | undefined;
let activeSlot = 0;
// 后台战斗会轮换自动存档，恢复时使用面板打开时展示的版本。
let shownPrevious: string | null = null;
const store = () => slot(localStorage, activeSlot);
const cycleKey = () => beforeCycle + (activeSlot ? "." + activeSlot : "");
function load() {
  try {
    activeSlot = selected(localStorage);
    return openSave(store());
  } catch {
    locked = true;
    return { state: w.fresh(), warning: "本地存储不可用，请导出备份" };
  }
}
const { state: s, warning } = load();
const scene = launch(s);
function notify(message: string) {
  text("toast", message);
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => text("toast", ""), 2500);
}
function save() {
  if (locked) return;
  try {
    persist(store(), s);
    lastSave = Date.now();
    text("save", "◆  已保存至本机");
  } catch {
    locked = true;
    text("save", "存储不可用，请导出备份");
  }
}
function log(msg: string) {
  logs.unshift(msg);
  logs.splice(20);
}
let currentPanel = "",
  teamRefresh = 0;
function popup(html: string, section = "") {
  const content = el("dialogContent");
  const open =
    section === "war" && section === currentPanel && dialog.open
      ? Array.from(content.querySelectorAll("details"), (d) => d.open)
      : [];
  if (dialog.open && section === currentPanel && section.startsWith("yard")) {
    const template = document.createElement("template");
    template.innerHTML = html;
    const current = content.querySelector(".yard");
    const updated = template.content.querySelector(".yard");
    if (
      current &&
      updated &&
      current.children.length === updated.children.length
    ) {
      Array.from(updated.children).forEach((part, i) => {
        if (!part.isEqualNode(current.children[i]))
          current.children[i].replaceWith(part);
      });
      return;
    }
  }
  currentPanel = section;
  content.innerHTML = html;
  if (open.length)
    content.querySelectorAll("details").forEach((d, i) => (d.open = open[i]));
  if (!dialog.open) dialog.showModal();
}
function receive(e: w.Event) {
  scene.effect(e);
  if (e.type === "hit") {
    if (s.lastPair && s.comboAt === s.elapsedTicks)
      notify("合击 · " + duets[s.lastPair - 1]);
    play(audio, s, e.critical ? "critical" : "strike");
    return;
  }
  if (e.type === "hurt") {
    play(audio, s, "hurt");
    return;
  }
  if (e.type === "lose") {
    log("力竭，已恢复气血并重试本关");
    notify("力竭回营 · 可强化装备后再战");
    return;
  }
  play(audio, s, e.gear || e.loot || e.beast ? "drop" : "victory");
  if (e.trial) {
    notify(e.trial);
    log(e.trial);
  }
  if (e.gear) {
    log("入行囊 · " + e.gear);
    if (!e.loot) notify("行囊 + " + e.gear);
  }
  if (e.loot) {
    log("拾得 " + e.loot);
    notify("拾得 " + e.loot + " · 可在装备中穿戴");
  }
  if (e.beast) {
    log("获得 · " + e.beast);
    notify("灵兽苑 + " + e.beast);
  }
  if (e.type === "finish" && s.clears === 1) celebrate();
}
function celebrate() {
  log("十二关尽破，斩落无首玄将");
  popup(
    '<h2>云关已破</h2><p>你踏过十二重山门，斩落无首玄将。江湖行迹已记入行记，末关将继续历练。你也可以返回前山，修至飞升。</p><button data-do="close">继续修行</button>',
  );
}
function run() {
  const now = Date.now();
  const away = now - s.time >= 15000;
  const clears = s.clears,
    kills = s.kills,
    gold = s.gold,
    serial = s.serial,
    stage = s.stage,
    portal = s.portal,
    region = s.region,
    line = route(s, w.stages);
  const won = s.victories,
    active = s.trial;
  const activeQuest = s.venture,
    waiting = s.fork;
  const previousRaid = s.raidTicks;
  const oldDay = s.calendar;
  if (!oldDay) rotate(s, s.time);
  const prior = away ? snapshot(s) : undefined;
  const res = advance(s, now, away ? undefined : receive);
  if (previousRaid && !s.raidTicks) {
    log(receipt(s));
    notify(receipt(s));
    save();
  }
  if (!waiting && s.fork) {
    save();
    if (!dialog.open) popup(panel(s, "adventures", NaN), "adventures");
  }
  if (activeQuest && !s.venture) {
    log(summary(s));
    notify(summary(s));
    save();
  }
  if (active && !s.trial) {
    const msg =
      won < s.victories
        ? "渡劫成功 · " + title(s)
        : "渡劫未成 · 丹阵保留，定力 +15%（最多 150%）";
    log(msg);
    notify(msg);
    if (won < s.victories) {
      scene.ascend();
      if (!away) play(audio, s, "rise");
    }
  }
  if (away && res.seconds && prior) {
    remember(s, prior, res.seconds);
    const msg =
      "离开 " +
      Math.floor(res.seconds) +
      " 秒 · 击败 " +
      res.kills +
      " · 铜钱 +" +
      res.gold +
      " · 修为净变动 " +
      res.xp +
      " · 获宝 " +
      (s.serial - serial) +
      " 件（含分解）";
    log(msg);
    notify(
      window.innerWidth <= 700
        ? "离线击败 " + res.kills + " · 详情见行记"
        : msg,
    );
    if (!clears && s.clears) celebrate();
  } else if (kills < s.kills) {
    log(
      "击败" +
        (portal && !s.wave
          ? gates[portal - 1][1]
          : region && !s.wave
            ? lords[region - 1][0]
            : w.foes[line[(s.wave + 3) % 4]]) +
        (s.kills - kills > 1 ? "等 " + (s.kills - kills) + " 敌" : "") +
        " · 铜钱 +" +
        (s.gold - gold) +
        " · 修为 +" +
        res.xp,
    );
  }
  if (region !== s.region && s.region) log("抵达" + lands[s.region - 1]);
  else if (stage !== s.stage)
    log("进入 " + w.areas[w.zone(s)] + " · 第 " + (s.stage + 1) + " 关");
  if (
    dialog.open &&
    currentPanel &&
    (currentPanel === "stable" || currentPanel.startsWith("yard")
      ? Math.floor(s.elapsedTicks / 10) !== teamRefresh
      : currentPanel === "guild"
        ? !!s.hall && Math.floor(s.elapsedTicks / 10) !== teamRefresh
        : ((currentPanel.startsWith("life") || currentPanel === "crossHome") &&
            Math.floor(s.elapsedTicks / 10) !== Math.floor(teamRefresh / 10)) ||
          oldDay !== s.calendar ||
          s.kills !== kills ||
          (["team", "tactics", "summary", "war", "studyLog"].includes(
            currentPanel,
          ) &&
            s.phase === 16 &&
            s.time !== teamRefresh))
  ) {
    teamRefresh =
      currentPanel.startsWith("life") || currentPanel === "crossHome"
        ? s.elapsedTicks
        : currentPanel === "guild" ||
            currentPanel === "stable" ||
            currentPanel.startsWith("yard")
          ? Math.floor(s.elapsedTicks / 10)
          : s.time;
    const pos = dialog.scrollTop;
    const html =
      currentPanel === "guide"
        ? guide(s)
        : currentPanel === "batch"
          ? batchPage(s)
          : panel(s, currentPanel, NaN);
    popup(html, currentPanel);
    dialog.scrollTop = pos;
  }
  if (away || now - lastSave > 3000 || s.kills !== kills) save();
  render();
}
function afford(price: number) {
  return price ? '<i class="coin"></i>' + num(price) : "已满级";
}
function gear(i: number) {
  const t = s.worn[i],
    v = s.forge[i] + 2 * t;
  const desc = [
    "攻击 +" + 3 * v,
    "气血 +" + 18 * v + " · 防御 +" + v,
    "暴击 +" + 3 * v + "%",
  ][i];
  return {
    title: w.items[i][t],
    info: v
      ? desc
      : ["强化增加攻击", "强化增加气血与防御", "强化提升暴击率"][i],
    level: s.forge[i],
    type: "forge",
    tone: "q" + t,
  };
}
function skill(i: number) {
  const v = s.skill[i];
  return {
    title: w.arts[i],
    level: v,
    info:
      v === 0
        ? ["三层剑气，六层贯穿", "提升气血与防御", "提升暴击率"][i]
        : [
            "攻击 +" +
              4 * v +
              (v >= 6 ? " · 贯穿" : v >= 3 ? " · 剑气" : " · 近击"),
            "气血 +" + 20 * v + " · 防御 +" + Math.floor(v / 2),
            "暴击 +" + 4 * v + "%",
          ][i],
    type: "skill",
    tone: "q1",
  };
}
function row(i: number) {
  const item = tab ? skill(i) : gear(i);
  const price = w.cost(s, tab ? "skill" : "forge", i);
  let wear = "";
  if (!tab)
    wear =
      '<button class="switch" data-do="bag" data-i="' +
      i +
      '">' +
      (s.found[i] > s.worn[i] ? "穿戴 ↑" : "换装") +
      "</button>";
  return `<div class="row"><i class="icon item${tab * 3 + i} ${item.tone}"></i><div class="name"><b>${item.title}</b> <small>+${item.level}</small><p>${item.info}</p></div>${wear}<button data-do="${item.type}" data-i="${i}" class="upgrade" ${!price || s.gold < price ? "disabled" : ""}>${tab ? "修炼" : "强化"} <span>${afford(price)}</span></button></div>`;
}
function map() {
  return w.areas
    .map(
      (title, z) =>
        `<div class="route"><b>${title}</b>${[0, 1, 2, 3]
          .map((j) => {
            const n = z * 4 + j;
            return `<button data-do="travel" data-i="${n}" class="${n === s.stage ? "chosen" : ""}" ${n > s.unlocked ? "disabled" : ""}>${n + 1}${n < s.unlocked || s.clears ? " ✓" : ""}</button>`;
          })
          .join("")}</div>`,
    )
    .join("");
}
function inventory() {
  const html =
    tab === 3
      ? '<div class="log"><button data-do="away">离线战报</button>' +
        '<button data-do="extra" data-section="studyLog" data-key="studyLog">战斗复盘</button>' +
        (s.lostTo ? "<p>" + report(s, w.foes) + "</p>" : "") +
        logs.map((v) => "<p>" + v + "</p>").join("") +
        "</div>"
      : tab === 2
        ? map()
        : [0, 1, 2].map(row).join("");
  if (stamp !== html) {
    const old = el("content").querySelector(".log")?.scrollTop;
    el("content").innerHTML = stamp = html;
    if (old && tab === 3) el("content").querySelector(".log")!.scrollTop = old;
  }
}
const icons = {
  pause: "M6 5h3v14H6z M15 5h3v14h-3z",
  play: "M6 4l14 8-14 8z",
  sound: "M3 9h4l5-5v16l-5-5H3z M16 8q4 4 0 8 M19 5q7 7 0 14",
  mute: "M3 9h4l5-5v16l-5-5H3z M16 9l6 6 M16 15l6-6",
  settings:
    "M3 6h4m4 0h10M3 12h10m4 0h4M3 18h4m4 0h10 M7 4h4v4H7z M13 10h4v4h-4z M7 16h4v4H7z",
};
function tool(id: string, icon: keyof typeof icons, label: string) {
  const b = el(id);
  if (b.title === label) return;
  b.title = label;
  b.setAttribute("aria-label", label);
  b.innerHTML =
    '<svg viewBox="0 0 24 24"><path d="' + icons[icon] + '"/></svg>';
}
function hint() {
  if (s.trial)
    return s.paused
      ? "点击右上角继续，恢复渡劫。"
      : "渡劫中 · 装备与护法变动下次生效。";
  if (s.resolve)
    return (
      "上次渡劫未成，定力使攻血提高 " + s.resolve * 15 + "%。可备战后重试。"
    );
  if (w.gate(s) > s.unlocked)
    return "突破需要通过第 " + w.gate(s) + " 关。修为可继续积累。";
  if (s.jade < crystals(s))
    return (
      "击败首领收集灵玉 " + s.jade + "/" + crystals(s) + "，再到渡劫台备战。"
    );
  if (w.need(s) && s.xp >= w.need(s))
    return "修为已满，突破可提升属性并恢复气血。";
  if (s.found.some((n, i) => n > s.worn[i]))
    return "拾得更好的装备，点「穿戴 ↑」查看。";
  if (s.deaths && !s.clears && w.boss(s))
    return "首领太强？强化兵器，或修炼长春功。";
  if (s.level === 8 && s.clears)
    return s.tower === 10
      ? "飞升登顶，山河无恙。"
      : "已飞升，在洛水城挑战试炼塔。";
  if (s.clears) return "十二关已通，继续积攒修为，问道飞升。";
  return "每三波掉落装备，重复品自动换成铜钱。";
}
function render() {
  text("forecast", skyName(s));
  document.body.classList.toggle("choosing", !!s.fork);
  document.body.classList.toggle("adventuring", !!s.venture);
  if (s.venture) {
    text("retreat", activeRun(s) ? withdrawal(s) : "撤离");
    text("situ", (s.paused ? "已暂停 · " : "") + progress(s));
    for (const [id, label, cd] of [
      ["burst", "剑雨", s.blast],
      ["frost", "寒潮", s.freeze],
    ] as const) {
      text(id, label + (cd ? " " + (cd / 10).toFixed(1) : ""));
      (el(id) as HTMLButtonElement).disabled =
        !!cd || s.paused || s.venture === 5;
    }
  }
  document.body.classList.toggle("trial", !!s.trial);
  if (s.trial) {
    text(
      "omens",
      (s.paused ? "暂停中 · " : "") +
        "气血 " +
        s.vital +
        (s.trial === 2
          ? " · 天雷 " +
            (1 + Math.floor(s.beat / 20)) +
            "/3 · " +
            ((20 - (s.beat % 20)) / 10).toFixed(1) +
            " 秒"
          : " · 心魔 " +
            s.shadow +
            " · " +
            (s.beat % 30 >= 20
              ? "重击将至"
              : "第 " + (1 + Math.floor(s.beat / 10)) + "/10 回合")),
    );
    const b = el("counter") as HTMLButtonElement;
    b.disabled = s.paused || s.counter || !ready(s);
    b.textContent = s.counter ? "已架招" : s.trial === 2 ? "御雷" : "反制重击";
  }
  text("guide", "指引 · " + objective(s)[0]);
  const bar = favoritesBar(s);
  if (el("favorites").dataset.list !== bar) {
    el("favorites").innerHTML = bar;
    el("favorites").dataset.list = bar;
  }
  const hero = w.stats(s),
    n = w.need(s);
  if (innerWidth <= 870) text("quickStatus", quickStatus(s, hero.hp));
  el("field").classList.toggle("squad", s.team.some(Boolean) || !!s.twin);
  el("field").classList.toggle("dual", !!s.twin);
  const skin = look(s) - 1;
  const fusion = el("unite") as HTMLButtonElement;
  fusion.hidden = !transformed(s);
  fusion.disabled = !canUnite(s);
  text("unite", unionLabel(s));
  text("autoCast", s.autoCast ? "自动施法 ✓" : "手动施法");
  techniques.forEach((name, i) => {
    const b = el("cast" + i) as HTMLButtonElement;
    b.disabled = !!s.heroCD[i];
    b.style.setProperty(
      "--charged",
      Math.max(0, 100 - (100 * s.heroCD[i]) / recovery[i]) + "%",
    );
    text(
      b.id,
      name +
        (s.heroCD[i]
          ? " " + (s.heroCD[i] / 10).toFixed(1)
          : s.queued === i + 1
            ? " ✓"
            : ""),
    );
  });
  if (
    document.body.classList.contains("theater") &&
    innerWidth <= 870 &&
    innerHeight > innerWidth
  ) {
    const hud = battleReadout(s, hero.hp);
    if (el("battleReadout").innerHTML !== hud)
      el("battleReadout").innerHTML = hud;
  }
  text(
    "battleInfo",
    s.portal && w.boss(s)
      ? edicts[Math.floor((s.portal - 1) / 3)]
      : tiers[s.rank] + " · " + elementNote(s),
  );
  text("enemyMods", modText(s));
  text("skin", (s.honor ? "「" + epithet(s) + "」" : "") + skins[skin]);
  text("pathChoice", s.path ? pathsInfo[s.path][0] : "流派");
  const pic = document.querySelector(".portrait")!;
  const cls = "portrait " + portrait(skin);
  if (pic.className !== cls) pic.className = cls;
  text("gold", num(s.gold));
  text("xp", num(s.xp));
  text("realm", title(s));
  text("progress", n ? num(s.xp) + " / " + num(n) : "已飞升");
  el("bar").style.width = (n ? Math.min(100, (100 * s.xp) / n) : 100) + "%";
  (el("ascend") as HTMLButtonElement).disabled =
    !!s.venture ||
    !!s.trial ||
    !n ||
    s.xp < n ||
    s.unlocked < w.gate(s) ||
    s.jade < crystals(s);
  text(
    "ascend",
    s.trial ? "渡劫中" : n ? (s.level >= 5 ? "渡劫" : "突破") : "已飞升",
  );
  text(
    "area",
    s.portal
      ? "跨界 · " + s.portal
      : s.region
        ? "十地 · " + s.region + "/10"
        : "第 " + String(s.stage + 1).padStart(2, "0") + " 关",
  );
  text(
    "place",
    s.portal
      ? s.palace
        ? halls[s.palace - 1]
        : titleOf(s.portal)
      : s.region
        ? lands[s.region - 1]
        : s.mode
          ? s.nightRun
            ? "夜间追猎"
            : s.raidTicks
              ? "世界首领"
              : s.climbing
                ? "无尽塔 " + (s.peak + 1) + "层"
                : challenges[s.mode] +
                  (s.mode === 2 ? " " + (s.tower + 1) + "层" : "")
          : w.areas[w.zone(s)],
  );
  document.body.classList.toggle("compact", s.compact);
  text("compact", s.compact ? "展开" : "精简");
  text(
    "activity",
    s.paused
      ? "已暂停"
      : s.raidTicks
        ? (s.raidTicks / 10).toFixed(1) + " 秒 · " + raidDamage(s) + " 伤害"
        : stance(s) ||
          (w.boss(s)
            ? foretold(s)
              ? "将施 · " + lords[s.region - 1][1]
              : bossWarning(s, w.monster(s) === 3)
            : roleSummary(s) || "自动战斗"),
  );
  text("auto", s.target ? "停止追踪" : s.auto ? "自动推进  ✓" : "本关循环  ↻");
  text(
    "score",
    "击败 " +
      num(s.kills) +
      "  ·  败退 " +
      num(s.deaths) +
      "  ·  通关 " +
      num(s.clears),
  );
  text("tip", hint());
  const step = s.wave;
  const path = route(s, w.stages)
    .map(
      (n, i) =>
        `<span class="${i === step ? "now" : i < step ? "done" : ""}">${i < step ? "✓ " : i === 3 ? "✦ " : "◆ "}${i === 3 && s.portal ? gates[s.portal - 1][1] : i === 3 && s.region ? lords[s.region - 1][0] : w.foes[n]}</span>`,
    )
    .join("<em></em>");
  if (el("path").innerHTML !== path) el("path").innerHTML = path;
  const stat = ["气血", "攻击", "防御", "暴击"]
    .map(
      (k, i) =>
        "<div>" +
        k +
        "<b>" +
        [s.hp + " / " + hero.hp, hero.atk, hero.def, hero.crit + "%"][i] +
        "</b></div>",
    )
    .join("");
  if (el("stats").innerHTML !== stat) el("stats").innerHTML = stat;
  tool(
    "pause",
    s.paused ? "play" : "pause",
    s.paused ? "继续挂机" : "暂停挂机",
  );
  tool("sound", s.sound ? "sound" : "mute", s.sound ? "关闭音效" : "开启音效");
  tool("settings", "settings", "设置与存档");
  inventory();
}
function bag(i: number) {
  const list = w.items[i]
    .slice(0, s.found[i] + 1)
    .map(
      (item, t) =>
        `<button class="choice" data-do="equip" data-i="${i}" data-tier="${t}" ${t === s.worn[i] ? "disabled" : ""}>${w.quality[t]} · ${item}　${["攻 +" + t * 6, "气血 +" + t * 36 + " 防 +" + t * 2, "暴击 +" + t * 6 + "%"][i]}<b>${t === s.worn[i] ? "已穿戴" : "穿戴"}</b></button>`,
    )
    .join("");
  popup(
    "<h2>" +
      w.slots[i] +
      " · 行囊</h2><p>更换装备保留强化等级。下方显示装备基础加成。</p>" +
      list,
  );
}
function settings() {
  popup(
    `<h2>设置与存档</h2><details><summary>键盘快捷键</summary><p>N 导航 · G 指引 · P 暂停或继续 · F 全屏 · 1 至 3 预约技能。弹窗中停用，Esc 关闭。</p></details><button data-do='slots'>角色 ${activeSlot + 1} · 存档与恢复</button><button data-do='transfer'>跨端迁移</button><p>击败三波敌群后挑战首领。败退会回到本关起点，保留战利品。点击「自动推进」可改为本关循环。</p><p>挂机时自动存档，离线最多结算 8 小时。暂停后停止收益。切换浏览器或打开另一版本前，请先导出。</p><button class="choice" data-do="shake">暴击震屏（本次）<b>${scene.shakeEnabled ? "开启" : "关闭"}</b></button><button class="choice" data-do="numbers">伤害数字<b>${s.numbers ? "开启" : "关闭"}</b></button><button class="choice" data-do="music">五音乐曲 · 随音效开关<b>${s.music ? "开启" : "关闭"}</b></button>${qualityPanel(s.detailLevel)}${soundSettings(s)}<div class="actions"><button data-do="export">导出存档</button><button data-do="import">导入存档</button><button data-do="reset">重新开始</button></div>`,
  );
}
function download(data = backup(s)) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([data], { type: "application/json" }));
  a.download = "像素问仙-" + Date.now() + ".json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 3000);
}
function replace(data: w.State) {
  if (locked) return alert("当前窗口只读，请先导出。");
  try {
    const next = { ...data, time: Date.now() };
    rotate(next, next.time);
    reserve(store(), s);
    persist(store(), next);
    Object.assign(s, next);
  } catch {
    return alert("备份失败，未替换角色。");
  }
  lastSave = Date.now();
  logs.length = 0;
  log("已载入 · " + title(s));
  notify("已载入 · " + title(s));
  dialog.close();
  render();
}
const file = el("restore") as HTMLInputElement;
file.onchange = async () => {
  const f = file.files?.[0];
  file.value = "";
  if (!f) return;
  const target = activeSlot;
  try {
    if (f.size > maxTransfer) throw Error();
    const data = decode(await f.text());
    if (target !== activeSlot) return alert("档位已切换，请重新选择文件。");
    if (confirm(comparison(s, data, target))) replace(data);
  } catch {
    alert("无法识别这个存档。当前进度已保留。");
  }
};
function chooseTab(i: number) {
  tab = i;
  document
    .querySelectorAll("nav button")
    .forEach((e, j) => e.classList.toggle("chosen", i === j));
  inventory();
}
function action(b: HTMLButtonElement) {
  const i = Number(b.dataset.i);
  switch (b.dataset.do || b.id) {
    case "gather":
      if (gather(s, i)) {
        dialog.close();
        notify("已设置循环 · 第 " + (i + 1) + " 关");
      } else popup(guide(s), "guide");
      break;
    case "away":
      popup(awayPage(s));
      return;
    case "guide":
      popup(guide(s), "guide");
      return;
    case "lessons":
      s.skipLessons = !s.skipLessons;
      popup(guide(s), "guide");
      break;
    case "locate": {
      dialog.close();
      if (i !== 5) s.compact = false;
      if (i < 4) chooseTab(i);
      const node =
        i === 5 ? el("field") : i === 4 ? el("ascend") : el("content");
      requestAnimationFrame(() => node.scrollIntoView({ block: "center" }));
      break;
    }
    case "batch":
      popup(batchPage(s), "batch");
      return;
    case "batchApply": {
      const plan = preview(s, i);
      if (
        plan.count &&
        confirm(
          labels[i] +
            " " +
            plan.count +
            " 次，花费 " +
            plan.price +
            " 铜，剩余 " +
            plan.s.gold +
            " 铜。确认执行？",
        )
      )
        Object.assign(s, plan.s);
      popup(batchPage(s), "batch");
      break;
    }
    case "directory":
      popup(directory(s));
      return;
    case "pin":
      pin(s, i);
      popup(directory(s));
      break;
    case "routes":
      if (s.fork) popup(panel(s, "adventures", NaN), "adventures");
      break;
    case "burst":
    case "frost":
      castOrder(s, b.id === "frost");
      break;
    case "retreat":
      if (s.venture) {
        finish(s, 3);
        log(summary(s));
      }
      break;
    case "hall": {
      if (
        b.dataset.act === "leavePact" &&
        !confirm("解盟会使关系降至交恶，并放弃未领取的物资。确定解盟？")
      )
        return;
      const name = (
        document.querySelector<HTMLInputElement>("#houseName")?.value || ""
      ).trim();
      if (!manageGuild(s, b.dataset.act!, i, name) && !s.hall) {
        text(
          "naming",
          "名称需为 2～8 个汉字、英文字母或数字，并满足立宗条件。",
        );
        return;
      }
      if (b.dataset.act === "guardHill" && s.venture === 7) {
        dialog.close();
        el("field").scrollIntoView({ block: "center" });
        break;
      }
      const pos = ["facility", "marchOn", "withdrawArmy"].includes(
        b.dataset.act!,
      )
        ? 0
        : dialog.scrollTop;
      popup(hallPanel(s), "guild");
      dialog.scrollTop = pos;
      break;
    }
    case "oldCycle": {
      try {
        const data = localStorage.getItem(cycleKey());
        if (data) return download(data);
      } catch {
        alert("无法读取本机备份");
        return;
      }
      alert("本机尚无轮回备份");
      return;
    }
    case "cycle": {
      if (
        !canCycle(s) ||
        !gifts[i] ||
        !confirm(
          "确定轮回并永久选择" +
            gifts[i] +
            "？" +
            cost +
            "将覆盖上次轮回备份。",
        )
      )
        return;
      try {
        localStorage.setItem(cycleKey(), backup(s));
      } catch {
        alert("备份写入失败，已取消轮回");
        return;
      }
      if (w.cycle(s, i)) {
        dialog.close();
        notify("轮回新生 · " + gifts[i]);
      }
      break;
    }
    case "extra":
      {
        const next = b.dataset.key === "outfit";
        const html = panel(s, next ? "owner" : b.dataset.key!, i);
        if (html) {
          popup(
            html,
            b.dataset.section ||
              (next
                ? "stash"
                : b.closest("dialog")
                  ? currentPanel
                  : b.dataset.key!),
          );
          if (
            next ||
            b.dataset.section ||
            b.dataset.key === "guild" ||
            b.dataset.key === "atlas" ||
            b.dataset.key === "chronicle" ||
            b.dataset.key === "catalog" ||
            s.fork ||
            b.dataset.key === "adventures"
          )
            dialog.scrollTop = 0;
        } else {
          dialog.close();
          if (s.venture) el("field").scrollIntoView({ block: "center" });
        }
      }
      break;
    case "unite":
      unite(s);
      break;
    case "cast":
      queue(s, i);
      break;
    case "autoCast":
      s.autoCast = !s.autoCast;
      break;
    case "compact":
      s.compact = !s.compact;
      break;
    case "fxVolume":
    case "bgmVolume":
      s[b.dataset.do === "fxVolume" ? "fxVolume" : "bgmVolume"] = i;
      settings();
      break;
    case "music":
      s.music = !s.music;
      if (s.music) s.sound = true;
      settings();
      break;
    case "bag":
      return bag(i);
    case "equip":
      w.equip(s, i, Number(b.dataset.tier));
      dialog.close();
      notify("已穿戴 " + w.items[i][s.worn[i]]);
      break;
    case "forge":
    case "skill": {
      const type = b.dataset.do === "skill" ? "skill" : "forge";
      if (w.improve(s, type, i))
        notify(
          (type === "skill" ? w.arts[i] : w.slots[i]) +
            " 提升至 +" +
            s[type][i],
        );
      break;
    }
    case "pause":
      s.paused = !s.paused;
      s.time = Date.now();
      break;
    case "auto":
      if (s.target) s.target = 0;
      else s.auto = !s.auto;
      break;
    case "travel":
      w.travel(s, i);
      notify("已前往第 " + (i + 1) + " 关");
      break;
    case "counter":
      parry(s);
      break;
    case "ascend":
      if (w.breakthrough(s, b.dataset.do === "ascend")) {
        if (s.trial) {
          dialog.close();
          el("field").scrollIntoView({ block: "center" });
          notify(s.paused ? "已入劫 · 点击继续挂机" : "心魔现身 · 迎击重招");
          break;
        }
        log("突破至" + title(s));
        notify("境界突破 · " + w.realms[s.level]);
        play(audio, s, "rise");
        scene.ascend();
      }
      break;
    case "sound":
      s.sound = !s.sound;
      break;
    case "transfer":
      popup(transferPage);
      return;
    case "sendFile":
      return download(portable(s));
    case "copySave": {
      const box = el("transferText") as HTMLTextAreaElement;
      box.value = portable(s);
      box.select();
      const message = el("transferStatus");
      message.textContent = "已选中，可手动复制。";
      navigator.clipboard
        ?.writeText(box.value)
        .then(() => (message.textContent = "已复制当前角色。"))
        .catch(() => {});
      return;
    }
    case "fromText": {
      try {
        const data = decode((el("transferText") as HTMLTextAreaElement).value);
        if (confirm(comparison(s, data, activeSlot))) replace(data);
      } catch {
        text("transferStatus", "文本不完整或版本不兼容，未改变本机进度。");
      }
      return;
    }
    case "slots":
      if (locked) return alert("当前窗口只读，请先导出。");
      shownPrevious = store().getItem(key + ".prev");
      popup(saves(localStorage, activeSlot, s));
      return;
    case "switchSlot": {
      if (locked || i === activeSlot || ![0, 1, 2].includes(i)) return;
      save();
      if (locked) return;
      try {
        const next = openSave(slot(localStorage, i));
        localStorage.setItem(activeKey, String(i));
        activeSlot = i;
        Object.assign(s, next.state);
        logs.length = 0;
        dialog.close();
        chooseTab(0);
        run();
        save();
        notify(next.warning || "已切换角色 " + (i + 1));
      } catch {
        alert("无法切换，请检查本机存储空间。");
      }
      return;
    }
    case "recover": {
      try {
        const previous = restore(
          (i ? shownPrevious : store().getItem(key + ".safe")) || "",
        );
        if (
          confirm("恢复 " + title(previous) + "？当前进度将保留在覆盖前备份。")
        )
          replace(previous);
      } catch {
        alert("备份无法读取，当前角色未变。");
      }
      return;
    }
    case "settings":
      return settings();
    case "detail":
      s.detailLevel = i;
      settings();
      break;
    case "shake":
      scene.shakeEnabled = !scene.shakeEnabled;
      settings();
      break;
    case "numbers":
      s.numbers = !s.numbers;
      settings();
      break;
    case "export":
      return download();
    case "import":
      return file.click();
    case "close":
      return dialog.close();
    case "reset":
      if (confirm("清空本机当前角色并重新开始？建议先导出备份。"))
        replace(w.fresh());
      return;
    default:
      return;
  }

  save();
  render();
}
document.addEventListener("click", (e) => {
  const b = (e.target as HTMLElement).closest("button");
  if (!b || b.disabled) return;
  if (
    window.AudioContext &&
    (s.sound || b.id === "sound" || b.dataset.do === "music")
  ) {
    audio ??= new AudioContext();
    void audio.resume();
  }
  play(audio, s, "press");
  if (b.dataset.tab !== undefined) return chooseTab(Number(b.dataset.tab));
  action(b);
});
log(warning || "进入云关 · 已开始自动历练");
if (warning) notify(warning);
if (locked) text("save", "存储不可用，请导出备份");
chooseTab(0);
run();
window.addEventListener("resize", render);
setInterval(() => {
  if (!document.hidden) run();
}, 80);
document.addEventListener("visibilitychange", () =>
  document.hidden ? save() : run(),
);
window.addEventListener("pagehide", save);
window.addEventListener("storage", (e) => {
  if (
    (e.key !== null && e.key !== slotName(activeSlot) && e.key !== activeKey) ||
    locked
  )
    return;
  locked = true;
  text("save", "其他窗口已存档，本页停止写入");
  notify("多窗口运行，请保留一个窗口并刷新");
});
let beat = 0,
  lastTheme = -1;
setInterval(() => {
  if (!audio || !s.music || !s.sound || s.paused || document.hidden) return;
  const index = theme(
    s,
    dialog.open && ["town", "guild", "home"].includes(currentPanel),
  );
  if (index !== lastTheme) {
    beat = 0;
    lastTheme = index;
  }
  play(audio, s, phrase(index, beat++), true);
}, 420);
