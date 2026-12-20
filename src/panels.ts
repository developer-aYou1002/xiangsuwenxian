import { yardPage } from "./yard.ts";
import { halls } from "./court.ts";
import { gatePanel, door } from "./gatePanel.ts";
import { titleOf } from "./beyond.ts";
import { journeyPage } from "./roamPanel.ts";
import { relation } from "./oaths.ts";
import { book, leaf } from "./hearts.ts";
import { farmPage } from "./farm.ts";
import { pickupPage, matches, condition } from "./pickup.ts";
import { comparePage, compareLink } from "./compare.ts";
import { foundry, entry } from "./foundry.ts";
import { reserved } from "./decks.ts";
import { studio } from "./branches.ts";
import { living } from "./pastime.ts";
import { chronicle } from "./chronicle.ts";
import { selectBlade, colors } from "./blades.ts";
import { exchange, setText } from "./loot.ts";
import { track, catalog } from "./catalog.ts";
import { hallPanel } from "./guild.ts";
import { adventures } from "./adventures.ts";
import { mapPanel } from "./mapPanel.ts";
import { lands } from "./atlas.ts";
import { pressure } from "./ordeal.ts";
import { fields, selectField } from "./domain.ts";
import { crystals, prepareRite, support } from "./rites.ts";
import { regalia } from "./ascensionArt.ts";
import { roadmap, rank } from "./realms.ts";
import { evolution } from "./skillArt.ts";
import { names as arrayNames, demands, formed } from "./arrays.ts";
import { pairs as duetsIDs, duets, notes } from "./combos.ts";
import { bonusTiers } from "./twins.ts";
import { elementNote, phases } from "./elements.ts";
import { tiers, rates, change } from "./difficulty.ts";
import { travel } from "./world.ts";
import { journalPage } from "./warJournal.ts";
import { wearCrest, crestPanel } from "./crests.ts";
import { follow } from "./riding.ts";
import { nurseryPage } from "./nursery.ts";
import { heroInterval } from "./heroSkills.ts";
import {
  workshop,
  markFor,
  resonanceStat,
  resonanceValue,
  preset,
  canApply,
  polishCost,
} from "./wardrobe.ts";
import {
  compose,
  components,
  canFuse,
  pairs,
  artName,
  encode,
} from "./creation.ts";
import { story, tales, visible } from "./legends.ts";
import { mission, routes, prizes, minutes, goal } from "./missions.ts";
import {
  forgeable,
  sources,
  treasuresList,
  description,
  refine,
  bind,
  refineCost,
  tints,
} from "./treasures.ts";
import { table } from "./metrics.ts";
import { configure, styles, spells } from "./tactics.ts";
import {
  health,
  allyStats,
  advanceAlly,
  threshold,
  limitLevel,
  realmPrice,
  professions,
} from "./followers.ts";
import {
  breeds,
  guardian,
  forms,
  talent,
  talents,
  hatch,
  evolve,
  setTrap,
} from "./beasts.ts";
import { foes, stages, realms } from "./world.ts";
import { membersOnField, moveRow, maxAllies } from "./formation.ts";
import { pathsInfo, resonance, switchPath } from "./paths.ts";
import {
  mainStat,
  wearer,
  equipped,
  score,
  intrinsic,
  grades,
  families,
  bonuses,
  effects as gearEffects,
  parts,
  title,
  capacity,
  manage,
  loadout,
} from "./loot.ts";
import { companions, party, price } from "./journey.ts";
import { train, traits, books, ranks, roots, effects } from "./training.ts";
import { visit, sects, objectives, quests } from "./town.ts";
import { challenge } from "./world.ts";
import type { State } from "./world.ts";
import { skins, requirements, choose, look, unlocked } from "./journey.ts";
import { portrait } from "./portrait.ts";
export { portrait };
export function button(key: string, i: number, label: string, ok = true) {
  return `<button data-do="extra" data-key="${key}" data-i="${i}" ${ok ? "" : "disabled"}>${label}</button>`;
}
function wardrobe(s: State) {
  return (
    "<h2>衣阁 · " +
    regalia[rank(s)] +
    "</h2><p>境界背饰随修行自动变化，幻化保留背饰。外观随境界变化，也可指定造型。收集对应装备后永久解锁。</p>" +
    button(
      "wear",
      0,
      "随境界 · " + skins[s.level >= 3 ? 2 : s.level ? 0 : 1],
      !!s.skin || s.matchGear,
    ) +
    button("match", 0, "随装备", !s.matchGear) +
    '<p>装备优先顺序为太虚印、寒玉杖及以上、衣甲、佩饰、青藤杖。</p><div class="looks">' +
    skins
      .map((name, i) =>
        button(
          "wear",
          i + 1,
          `<i class="${portrait(i)}"></i>A0${i + 1} ${name}<small>${look(s) === i + 1 ? "穿戴中" : unlocked(s, i) ? "幻化" : requirements[i] + "解锁"}</small>`,
          unlocked(s, i) && s.skin !== i + 1,
        ),
      )
      .join("") +
    "</div>" +
    crestPanel(s) +
    "<h3>御剑幻化</h3><p>剑入囊后永久解锁。飞剑随身出招，不改变装备或属性。</p><div class='actions'>" +
    button("blade", 0, "收剑", !!s.blade) +
    families
      .map((name, i) =>
        button(
          "blade",
          i + 1,
          `<span style="color:#${colors[i].toString(16)}">◆</span> ${name}剑${s.blade === i + 1 ? " · 使用中" : s.blades[i] ? "" : " · 未收集"}`,
          !!s.blades[i] && s.blade !== i + 1,
        ),
      )
      .join("") +
    "</div>"
  );
}
function link(key: string, label: string) {
  return `<button data-do="extra" data-key="${key}" data-section="${key}">${label}</button>`;
}
function tacticsPanel(s: State) {
  return `<h2>自动战斗</h2><p>当前方案 · ${styles[s.strategy] ?? "自定义"}</p>
 <div class="actions">${styles.map((v, i) => button("plan", i, v)).join("")}</div>
 <p>选择预设会重置全队规则。每次出手按顺序使用首个满足条件的功法，冷却中仍可普攻。离线同样生效。</p>
 <article>回春丹 × ${s.medicine} · 药草 ${s.herbs}<p>主角回复 35% 气血 · 冷却 ${s.drinkCD / 10} / 8 秒</p>
 <div class="actions">${button("drink", 0, s.drinkAt ? "气血 ≤ " + s.drinkAt * 10 + "%" : "用丹已关")}${button("brew", 0, "炼一颗 · 2 草", s.herbs >= 2)}</div></article>
 <p>点击条件循环调整。群疗看全队最低血线，打断针对玄将重斩和灵鹿后期。斩妖追加三倍攻击，烈阳追加一倍。</p>
 ${
   s.bond.some(Boolean)
     ? companions
         .map(([name], i) =>
           !s.bond[i]
             ? ""
             : `<article><b>${name} · ${s.spellCD[i] ? spells[s.lastSpell[i] - 1] + " " + s.spellCD[i] / 10 + " 秒" : "就绪"}</b>
 ${s.order
   .slice(i * 4, i * 4 + 4)
   .map((v, k) => {
     const n = i * 4 + v,
       r = s.rules[n];
     return `<div class="actions">${button("first", i * 4 + k, (k ? "↑ " : "首选 ") + spells[v] + " " + [7, 6.5, 4.5, 3.5][v] + "s", !!k)}${button("rule", n, !r ? "已关" : v === 0 ? "群疗 ≤ " + r * 10 + "%" : v === 2 ? "敌血 ≤ " + r * 10 + "%" : v === 1 ? "打断" : "随时")}</div>`;
   })
   .join("")}</article>`,
         )
         .join("")
     : "结识道友后可单独调整功法。"
 }`;
}
function beastPanel(s: State) {
  return `<h2>灵兽苑</h2><button data-do="extra" data-key="stable" data-section="stable">灵兽山庄 · 繁育与骑乘</button><p>药草 ${s.herbs} · 玄铁 ${s.ore} · 随行 ${breeds[s.spirit - 1] ?? (s.pet ? "灵狐" : "无")}</p>
 <p>布网后下次击败目标必得灵卵。首领首次必掉幼兽，之后每次 25%。孵化消耗 3 草，资质 50～100，变异率 10%。同种合并保留最高资质与变异，每次增加一重血脉，最多六重。</p>
 ${s.trap ? button("untrap", 0, "收回捕网 · " + breeds[s.trap - 1] + " · 返还 2 草") : ""}
 ${breeds
   .map((name, i) => {
     const r = s.evolution[i],
       active = s.spirit === i + 1,
       owned = s.aptitude[i] > 0;
     const locations = stages
       .flatMap((row, k) => (row.includes(i) ? [k + 1] : []))
       .join("、");
     return `<article><b>${active ? "◆ " : ""}${name} · ${owned ? forms[r] : "未契约"}${s.mutation[i] ? " · 变异" : ""}</b>
 <p>${foes[i]} · 第 ${locations} 关 · ${guardian(i) ? "幼兽" : "灵卵"} × ${s.eggs[i]}<br>${talents[i]}${owned ? " +" + talent(s, i) + " · 资质 " + s.aptitude[i] + " · 血脉 " + s.blood[i] : ""}</p>
 <div class="actions">${guardian(i) ? "" : button("trap", i, s.trap === i + 1 ? "捕捉中" : "布网 · 2 草", !s.trap && s.herbs >= 2)}
 ${button("hatch", i, (guardian(i) ? "育幼" : "孵化") + " · 3 草", s.eggs[i] > 0 && s.herbs >= 3)}
 ${owned ? button("follow", i, s.uniteTicks ? "合体中" : active ? "召回" : "随行", !s.uniteTicks) + button("evolve", i, r === 2 ? "已化形" : "进化 · 血脉 " + (1 + r * 2) + " · " + 5 * (r + 1) + " 铁", r < 2 && s.blood[i] >= 1 + r * 2 && s.ore >= 5 * (r + 1)) : ""}</div></article>`;
   })
   .join(
     "",
   )}<p>每次一只随行，灵狐原有伤害与御兽加成始终保留。变异改变外观并强化能力。</p>`;
}
let washing = 0;
let owner = 0,
  category = 0;
const members = ["主角", ...companions.map((c) => c[0])];
function altar(s: State) {
  const { attack, life, aid } = support(s);
  return `<h2>渡劫台 · 灵玉 ${s.jade}</h2>
<p>${tiers[s.rank]} · 心魔气血 +${pressure(s).life}% · 心魔及天雷伤害 +${pressure(s).damage}%</p>
${s.trial ? "<p>渡劫中，关闭面板可迎击。入劫时已锁定难度与准备。</p>" : ""}
<article>境界神通 · 已唤出 ${s.echoes} 道分身<p>元婴后主角每四击召唤分身，每道追加 65% 攻击，合体起双分身。化神后可选万剑域提升至 105%，或玄水域使全队受到的敌方基础反击降低 12%。</p>
<div class="actions">${fields.map((f, i) => button("domain", i, (s.fieldArt === i ? "✓ " : "") + f, s.level >= 7 && s.fieldArt !== i)).join("")}</div></article>
<p>十二关通关后，化神至渡劫修为获取 ×3。每次通关增加 2% 劫中攻血，当前 +${Math.min(25, s.clears * 2)}%，最高 25%。</p><p>心魔十回合，每三击蓄力，亮红圈时反制可免伤并双倍还击。破魔恢复 35% 气血，随后承受三道天雷，每道 2 秒。自动减伤 40%，落雷前 1.2 秒手动御雷减伤 85%。失败保留全部投入，定力每层加 15% 攻血。</p>
<p>定力 ${s.resolve}/10 · 渡劫成功 ${s.victories} 次</p>
${s.level === 8 ? '<button data-do="ascend" ' + (s.trial ? "disabled" : "") + ">重温天劫 · 不耗材料</button>" : ""}
<p>金丹起需灵玉，首领掉落 1～3 枚。成功扣除 ${crystals(s)} 枚。丹阵可选，随成功消耗。法宝与护法保留。</p>
${
  s.level < 5
    ? ""
    : `<article>劫中攻击 +${attack}% · 气血 +${life}%<p>药草 ${s.herbs} · 玄铁 ${s.ore} · 阵印可免费切换</p>
<div class="actions">${button("rite", 0, s.pill ? "凝神丹已备" : "凝神丹 +25% 血 · 3 草", !s.pill && s.herbs >= 3)}
${["诛魔阵 +18% 攻", "御雷阵 +20% 血"].map((n, j) => button("rite", j + 1, (s.sigil === j + 1 ? "已布 · " : s.sigil ? "改布 · " : "2 铁 · ") + n, s.sigil !== j + 1 && !!(s.sigil || s.ore >= 2))).join("")}</div>
<p>本命法宝 · ${treasuresList[s.destiny[0] - 1] || "未绑定"}，每炼化一级 +4% 攻。战阵成阵 +10% 血（${formed(s) ? "已生效" : "未成阵"}）。</p><div class="actions">${link("treasures", "绑定法宝")}${link("war", "调整战阵")}</div></article>
<article>道友护法 · 攻血各 +${aid}%<p>好感、境界提高加成，派遣中无法护法。</p><div class="actions">${button("rite", 3, "独渡", !!s.protector)}${s.bond.map((b, j) => (b ? button("rite", j + 4, companions[j][0] + (s.jobs[j] ? "派遣中" : s.protector === j + 1 ? " · 护法" : " +" + (5 + b + s.allyRealm[j]) + "%"), !s.jobs[j] && s.protector !== j + 1) : "")).join("")}${link("team", "结识道友")}</div></article>`
}`;
}
export function panel(s: State, key: string, i: number) {
  if (key.startsWith("yard")) return yardPage(s, key, i);
  if (key === "weeklyLog") return journalPage(s);
  if (key.startsWith("stable")) return nurseryPage(s, key, i);
  if (key.startsWith("cross")) return gatePanel(s, key, i);
  if (key.startsWith("heart")) return book(s, key);
  if (key.startsWith("farm")) return farmPage(s, key);
  if (key.startsWith("pick")) return pickupPage(s, key);
  if (key.startsWith("compare")) return comparePage(s, key, owner);
  if (key.startsWith("mill")) return foundry(s, key, i, owner);
  if (key.startsWith("lifeRoam")) return journeyPage(s, key, i);
  if (key.startsWith("life")) return living(s, key, i);
  if (
    key === "chronicle" ||
    key.startsWith("bookP8") ||
    ["bookChain", "bookClimb", "bookLeave"].includes(key)
  )
    return chronicle(s, key, i);
  if (key === "exchange") {
    exchange(s, i);
    return catalog(s);
  }
  if (key === "track") return track(s, i) ? "" : catalog(s);
  if (key === "catalog") return catalog(s);
  if (key === "guild") return hallPanel(s);
  if (
    [
      "weeklyUse",
      "weeklyExit",
      "weeklyStart",
      "weeklyRoad",
      "adventures",
      "delve",
      "node",
      "barter",
      "tile",
      "pack",
      "boon",
      "surge",
      "front",
      "orders",
    ].includes(key)
  )
    return adventures(s, key, i);
  if (
    [
      "atlas",
      "localAccept",
      "deliver",
      "secret",
      "engrave",
      "pin",
      "sail",
      "homeward",
    ].includes(key)
  )
    return mapPanel(s, key, i);
  if (key === "domain") {
    selectField(s, i);
    return door + altar(s) + roadmap(s);
  }
  if (key === "road" || key === "rite") {
    if (key === "rite") prepareRite(s, i);
    return door + altar(s) + roadmap(s);
  }
  if (key === "element" && phases[i]) {
    s.element = i;
    return war(s);
  }
  if (key === "twin") {
    s.focusTwin = !s.focusTwin;
    return war(s);
  }
  if (key === "difficulty") {
    change(s, i, travel);
    return war(s);
  }
  if (key === "spacing" && [0, 1, 2].includes(i)) {
    s.spacing = i;
    return war(s);
  }
  if (key === "deploy") {
    moveRow(s, i);
    return war(s);
  }
  if (["aim", "cut", "fallBack", "coverUnit", "taunt"].includes(key)) {
    issue(s, key, i);
    return war(s);
  }
  if (key === "direct" && plans[i]) {
    s.directives[i] = 1 - s.directives[i];
    return war(s);
  }
  if (key === "safety" && [3, 5, 7].includes(i)) {
    s.safety = i;
    return war(s);
  }
  if (key === "soloChallenge" && soloIntro(s)) {
    s.soloChallenge = !s.soloChallenge;
    return war(s);
  }
  if (key === "war") return war(s);
  if (["beasts", "trap", "untrap", "hatch", "follow", "evolve"].includes(key)) {
    if (key === "trap") setTrap(s, i);
    if (key === "untrap" && s.trap) {
      s.herbs += 2;
      s.trap = 0;
    }
    if (key === "hatch") hatch(s, i);
    if (key === "evolve") evolve(s, i);
    if (key === "follow") follow(s, i);
    return beastPanel(s);
  }
  if (["treasures", "refine", "bind", "bindNew"].includes(key)) {
    if (key === "refine") refine(s, i);
    if (key === "bindNew") bind(s, Math.floor(i / 4), 8 + (i % 4));
    if (key === "bind") bind(s, Math.floor(i / 8), i % 8);
    return (
      `<h2>本命法宝</h2><p>${s.gold} 铜 · ${s.ore} 玄铁。每人可绑定一件，点其他成员转交，原法宝归库。功效随炼化提升。</p>` +
      treasuresList
        .map((name, n) => {
          const r = s.refined[n],
            cost = refineCost(r),
            id = s.destiny.indexOf(n + 1);
          return `<article><b style="color:#${tints[n].toString(16)}">${name} · ${r ? r + " 阶" : "未铸"}</b>　${members[id] || ""}<p>${description(n, r || 1)}${n >= 8 ? " · " + lands[sources[n - 8]] + (forgeable(s, n) ? "已平定" : "首胜解锁") : ""}</p>
 <div class="actions">${button("refine", n, r === 5 ? "圆满" : (r ? "炼化" : "铸造") + " · " + cost.gold + " 铜 " + cost.ore + " 铁", forgeable(s, n) && r < 5 && s.gold >= cost.gold && s.ore >= cost.ore)}</div>
 ${r ? '<div class="actions">' + members.map((v, j) => (!j || s.bond[j - 1] ? button(n < 8 ? "bind" : "bindNew", n < 8 ? 8 * j + n : 4 * j + n - 8, (id === j ? "卸下 · " : "") + v) : "")).join("") + "</div>" : ""}</article>`;
        })
        .join("")
    );
  }
  if (
    [
      "missions",
      "accept",
      "abandon",
      "collect",
      "send",
      "recall",
      "return",
    ].includes(key)
  ) {
    mission(s, key, i);
    const f = s.bounty - 1,
      done = s.hunted === goal(f);
    return `<h2>洛水悬赏</h2><p>完成 ${s.solved} 单 · 每单 500 铜、10 灵砂。按整波主目标计数。</p>
 ${s.bounty ? `<article>${foes[f]} · ${s.hunted}/${goal(f)} · 第 ${stages.flatMap((row, k) => (row.includes(f) ? [k + 1] : [])).join("、")} 关<div class="actions">${button(done ? "collect" : "abandon", 0, done ? "领取赏金" : "放弃通缉")}</div></article>` : '<div class="actions">' + foes.map((v, j) => button("accept", j, v + " × " + goal(j))).join("") + "</div>"}
 <h2>道友派遣</h2><p>未上阵道友可接令，提前召回无收益。离线最多 8 小时，暂停时停止计时。已归队 ${s.returned} 次。</p>
 ${routes.map((v, j) => `<p>${v} · ${minutes[j]} 分钟 · ${prizes[j]}</p>`).join("")}
 ${
   companions
     .map(([name], j) => {
       if (!s.bond[j] || s.team.includes(j + 1)) return "";
       const remaining = Math.max(
         0,
         Math.ceil((s.due[j] - s.elapsedTicks) / 600),
       );
       return `<article>${name} · ${s.jobs[j] ? routes[s.jobs[j] - 1] + (remaining ? " · 剩 " + remaining + " 分钟" : " · 完成") : "待命"}<div class="actions">${s.jobs[j] ? button(remaining ? "recall" : "return", j, remaining ? "提前召回" : "领取 " + prizes[s.jobs[j] - 1]) : routes.map((v, k) => button("send", j * 3 + k, v.slice(-2))).join("")}</div></article>`;
     })
     .join("") || "<p>暂无待命道友，可在道友面板安排离队。</p>"
 }`;
  }
  if (["creation", "combine", "part", "write", "useArt"].includes(key)) {
    compose(s, key, i);
    return `<h2>自创武学</h2><p>已施展 ${s.invocations} 次 · 玄铁 ${s.ore}。两门功法各修至三层后，消耗 5 铁永久解锁一组组件。原有功法保留。</p>
 ${pairs.map(([a, b], j) => `<article><b>${books[a]} ${s.manual[a]} ＋ ${books[b]} ${s.manual[b]}</b><p>${components.map((row) => row[j]).join(" · ")}</p>${button("combine", j, s.recipes[j] ? "已融会" : "融合 · 5 铁", canFuse(s, j))}</article>`).join("")}
 <h2>推演招式</h2>
 ${components.map((row, j) => `<p>${["元素 · 赤焰增伤六成，寒冰封招，青木回血", "触发 · 每三击、暴击或内力蓄满", "范围 · 集中主目标、偏重侧翼或均衡"][j]}</p><div class="actions">${row.map((v, k) => button("part", j * 3 + k, (s.recipes[k] && s.design[j] === k ? "✓ " : "") + v, !!s.recipes[k])).join("")}</div>`).join("")}
 <p>写入自动装备，可重写卷轴，不消耗材料。</p>
 ${s.scrolls.map((v, j) => `<article>卷${j + 1} · ${artName(v)}<div class="actions">${button("write", j, v ? "重写" : "写入", s.design.every((k) => s.recipes[k]) && v !== encode(s.design))}${button("useArt", j, s.usingArt === j + 1 ? "卸下" : "装备", !!v)}</div></article>`).join("")}`;
  }
  if (key === "summary") {
    const label = (mode: number, stage: number) =>
      mode === 2
        ? "试炼塔"
        : ["主线", "秘境"][mode] + " · 第 " + (stage + 1) + " 关";
    return `<h2>队伍战报</h2><p>本场 · ${s.palace ? halls[s.palace - 1] : s.portal ? titleOf(s.portal) : lands[s.region - 1] || label(s.mode, s.stage)} · ${s.duration / 10} 秒</p>${table(members, s.totals, s.duration)}
 ${s.result ? `<p>上场${["", "胜利", "败退", "撤离"][s.result]} · ${s.lastPalace ? halls[s.lastPalace - 1] : s.lastPortal ? titleOf(s.lastPortal) : lands[s.lastRegion - 1] || label(s.lastMode, s.lastStage)} · ${s.lastDuration / 10} 秒</p>${table(members, s.previous, s.lastDuration)}` : "<p>结束一关后保留上一场战报。</p>"}
 <p>按整关统计，含所有波次。贡献为实际输出、有效治疗和承伤之和占全队比例。回营与过波恢复不计入治疗。</p>`;
  }
  if (["tactics", "brew", "plan", "drink", "rule", "first"].includes(key)) {
    configure(s, key, i);
    return tacticsPanel(s);
  }
  if (["record", "forget", "apply", "mark", "repair", "polish"].includes(key)) {
    workshop(s, key, i, owner);
    return stash(s);
  }
  if (key === "category") {
    category = i;
    return stash(s);
  }
  if (key === "selectMod") {
    washing = washing === i ? 0 : i;
    return stash(s);
  }
  if (/^wash[0-4]$/.test(key)) {
    manage(s, key, i, owner);
    return stash(s);
  }
  if (key === "stash" && i === 0) {
    washing = 0;
    category = 0;
    owner = 0;
  }
  if (key === "owner") {
    owner = i;
    category = 0;
    return stash(s);
  }
  if (key.startsWith("study")) return studio(s, key, i);
  if (key === "paths" || key === "path") {
    if (key === "path") switchPath(s, i);
    return pathPanel(s);
  }
  if (
    [
      "autoLock",
      "recommend",
      "strip",
      "stash",
      "don",
      "lock",
      "filter",
      "gem",
      "scrap",
      "reroll",
      "recast",
    ].includes(key)
  ) {
    manage(s, key, i, owner);
    return stash(s);
  }
  if (
    ["town", "market", "sect", "encounter", "claim", "challenge"].includes(key)
  ) {
    if (key === "challenge" && challenge(s, i)) return "";
    visit(s, key, i);
    return city(s);
  }
  if (
    [
      "arts",
      "book",
      "mount",
      "fuse",
      "meridian",
      "root",
      "home",
      "pills",
      "pet",
      "craft",
      "cave",
    ].includes(key)
  ) {
    train(s, key, i);
    return ["home", "pills", "pet", "craft", "cave"].includes(key)
      ? home(s)
      : library(s);
  }
  if (key === "array" && arrayNames[i]) {
    s.array = i;
    return team(s);
  }
  if (key === "row") {
    moveRow(s, i);
    return team(s);
  }
  if (key === "promote") {
    advanceAlly(s, i);
    return team(s);
  }
  if (["team", "invite", "swap", "gift"].includes(key)) {
    party(s, key, i);
    return team(s);
  }
  if (key === "story") {
    story(s, i);
    return team(s);
  }
  if (key === "match") {
    s.skin = 0;
    s.matchGear = true;
  }
  if (key === "wearCrest") wearCrest(s, i);
  if (key === "blade") selectBlade(s, i);
  if (key === "wear") choose(s, i);
  return wardrobe(s);
}
function team(s: State) {
  return (
    `<h2>结伴同行</h2><div class="actions">${link("heartList", "情缘簿")}${link("missions", "派遣")}${link("tactics", "自动战斗")}${link("summary", "队伍战报")}${link("treasures", "本命法宝")}</div>${lineup(s)}<p>主角倒下全队回营，道友阵亡后过关或回营复活。上阵历练自动升级，每五级可突破。双好感 ≥ 3 时合击 +50%。余额 ` +
    s.gold +
    " 铜</p>" +
    companions
      .map(([name, skill, story], i) => {
        if (i >= 4 && !s.bond[i]) {
          const j = i - 4,
            ready = visible(s, j),
            met = s.chapters[j] > 0;
          return `<article>${ready || met ? '<i class="' + portrait(i + 4) + '"></i>' : ""}<b>${ready || met ? name : "隐世奇遇"} · ${tales[j][3]}</b><p>${met ? "「" + story + "」" : ready ? skill : "循线索寻访"}</p>${button("story", j, met ? tales[j][4] + " · 结缘" : "探访", ready || met)}</article>`;
        }
        const rank = s.bond[i],
          gear = s.relic[i],
          active = s.team.includes(i + 1);
        return `<article><i class="${portrait(i + 4)}"></i><b>${name} · 好感 ${rank}</b><p>${skill}</p>${rank ? profile(s, i) : ""}${rank >= 3 ? "<p>「" + story + "」</p>" : ""}<div class="actions">${rank ? leaf(i, "情缘") : ""}${button("invite", i, i < 4 && s.unlocked < i ? "通关第 " + i + " 关" : rank === 5 ? relation(s, i) : (rank ? "赠礼 " : "结识 ") + price(rank), (i >= 4 || s.unlocked >= i) && rank < 5 && s.gold >= price(rank))}${rank ? button("swap", i, s.jobs[i] ? "派遣中" : active ? "离队" : "上阵", !s.jobs[i] && (active || s.team.includes(0) || s.team.length < maxAllies(s))) + button("gift", i, "法器 +" + gear + (gear < 5 ? " ↑ " + price(gear) : ""), gear < 5 && s.gold >= price(gear)) : ""}</div></article>`;
      })
      .join("")
  );
}
function option(s: State, key: string, i: number, label: string) {
  return button(key, i, label, train(structuredClone(s), key, i));
}
function upgrade(s: State, key: "cave" | "meridian", name: string) {
  return option(
    s,
    key,
    0,
    name +
      " " +
      s[key] +
      (s[key] < 6 ? " ↑ " + 100 * (s[key] + 1) ** 2 + " 铜" : " 已满"),
  );
}
function home(s: State) {
  const a = traits(s);
  return `<h2>洞府</h2><div class="actions">${link("yard", "溪山家园")}${link("treasures", "本命法宝")}${link("beasts", "灵兽苑")}</div><p>铜钱 ${s.gold} · 药草 ${s.herbs} · 玄铁 ${s.ore}<br>每两波采药 ${1 + s.cave} 株，首领掉落玄铁。悟性使每次击杀额外获得 ${a.insight} 修为。</p>
${upgrade(s, "cave", "扩建 · 采药与悟性")}
<article>丹房与灵兽<p>淬体丹永久增加 15 气血。灵狐每阶追加 4 伤害。</p><div class="actions">${option(s, "pills", 0, "炼丹 " + s.pills + "/6 · 4 草")}${option(s, "pet", 0, "灵狐 " + s.pet + "/6 · 6 草")}</div></article>
<article>炼器 · 云纹套装 ${a.sets} 阶<p>锻成自动穿戴。三件齐升每阶再加 5 攻、1 防，福缘 ${a.luck}% 额外得铁。</p>${["发冠 · 防御 +2", "步履 · 闪避 +2% 身法 +3", "腰带 · 气血 +24"].map((n, i) => "<p>" + n + "　" + option(s, "craft", i, "+" + s.craft[i] + (s.craft[i] < 6 ? " ↑ " + (s.craft[i] + 1) + " 铁" : " 已满")) + "</p>").join("")}</article>`;
}
function library(s: State) {
  const a = traits(s);
  return `<h2>藏经阁</h2>${link("creation", "融合法诀 · 自创武学")}<p>铜钱 ${s.gold} · 玄铁 ${s.ore} · 闪避 ${a.dodge}%<br>每击积蓄 ${20 + a.speed} 内力，满百自动释放。每通一脉加 2 攻、1 身法、4 爆发伤害。</p>
${upgrade(s, "meridian", "通脉")}
<p>后天可择灵根 · 每次 80 铜</p><div class="actions">${roots
    .slice(1)
    .map((name, i) =>
      option(s, "root", i + 1, (s.root === i + 1 ? "✓ " : "") + name),
    )
    .join("")}</div>
<p>任选两门装配。宗师携两门三层武学，可融合，双修时爆发追加半次攻击。</p>
${option(s, "fuse", 0, s.fusion ? "已融会" : "融合 · 5 铁")}
${books
  .map((name, i) => {
    const v = s.manual[i];
    return `<article><b>${name} · ${ranks[v]}</b><p>${effects[i]}</p><div class="actions">${option(s, "book", i, i > s.unlocked ? "通关第 " + i + " 关" : v === 6 ? "圆满" : "研习 " + 40 * (1 + v) ** 2 + " 铜")}${option(s, "mount", i, s.school.includes(i + 1) ? "卸下" : "装配")}</div></article>`;
  })
  .join("")}`;
}
function city(s: State) {
  const q = s.quest;
  return `<h2>洛水城</h2>${link("missions", "悬赏与派遣")}<p>铜钱 ${s.gold} · 玄铁 ${s.ore} · 药草 ${s.herbs}</p>
<article><b>山河志 · ${q}/${quests.length}</b><p>${quests[q] ?? "功德圆满，山河无恙。"}</p>
${q < quests.length ? button("claim", q, "领 " + (q + 1) * 100 + " 铜与 " + (q + 1) + " 铁", objectives(s)[q]) : ""}</article>
<article><b>山中奇遇</b><p>每击败十敌，游方道人赠一份机缘。剩余 ${Math.floor(s.kills / 10) - s.encounter} 次</p><div class="actions">${[0, 1].map((i) => button("encounter", i, i ? "听道 +80 修为" : "寻矿 +3 玄铁", s.kills >= 10 * (s.encounter + 1))).join("")}</div></article>
<article><b>铁匠铺与药行</b><p>每份 150 铜</p><div class="actions">${button("market", 0, "买 2 玄铁", s.gold >= 150)}${button("market", 1, "买 5 药草", s.gold >= 150)}</div></article>
<article><b>武馆 · ${sects[s.sect]}</b><p>过首关后可拜师或改投，每次 100 铜</p><div class="actions">${sects
    .slice(1)
    .map((n, i) =>
      button(
        "sect",
        i + 1,
        n,
        s.unlocked > 0 && s.gold >= 100 && s.sect !== i + 1,
      ),
    )
    .join("")}</div></article>
<article><b>山门试炼</b><p>过首关开放。秘境比当前关高两级，奖励 12 草与 4 铁。塔中单挑首领，逐层变强。胜败均回到原关起点。</p><div class="actions">${button("challenge", 1, "青竹秘境 · 已破 " + s.ruins, !s.mode && s.unlocked > 0)}${button("challenge", 2, "登塔 " + s.tower + "/10", !s.mode && s.unlocked > 0 && s.tower < 10)}</div></article>`;
}
function professionName(mark: number) {
  return mark > 9 ? professions[mark - 10] : pathsInfo[mark - 1][0];
}
function wardrobePanel(s: State, matching: number) {
  const mark = markFor(s, owner),
    stat = resonanceStat(mark);
  return `<article><b>${professionName(mark)}专属 · ${matching}/6 · ${matching >= 6 ? "已激活" : "共鸣"}</b><p>六件同职业铭刻激活 ${bonuses[stat]} +${resonanceValue(stat)}。部位强化随换装继承。秘境、登塔结算时上阵装备耐久 −10，耗尽只在副本失效。余额 ${s.gold} 铜。</p>
 ${[0, 1, 2]
   .map((j) => {
     const row = preset(s, owner, j),
       count = row.filter(Boolean).length,
       ok = canApply(s, owner, row);
     return `<div class="actions">${button("record", j, (count ? "覆盖" : "保存") + "方案" + (j + 1), equipped(s, owner).some(Boolean))}${button("apply", j, ok ? "穿戴 " + count + " 件" : count ? "他人占用" : "空", ok)}${button("forget", j, "清空", !!count)}</div>`;
   })
   .join(
     "",
   )}<p>保存的灵装不可分解。切换方案只替换本人的十件灵装。</p></article>`;
}
function gearPanel(s: State, g: State["bag"][number], on: boolean) {
  const r = s.polish[owner * 10 + g.slot],
    cost = polishCost(r);
  return `<p>耐久 ${g.durability} · ${g.mark ? professionName(g.mark) + "铭刻" : "未铭刻"}${reserved(s, g.id) ? " · 方案保护" : ""}${on ? " · 部位 +" + r : ""}</p>
 <div class="actions">${on ? button("mark", g.id, (g.mark ? "改刻" : "铭刻") + professionName(markFor(s, owner)) + " · 5 砂", s.dust >= 5 && g.mark !== markFor(s, owner)) + button("polish", g.id, r === 6 ? "已满" : "强化 " + cost + " 铜", r < 6 && s.gold >= cost) : ""}${g.durability < 100 ? button("repair", g.id, "修复 100 铜", s.gold >= 100) : ""}</div>`;
}
function stash(s: State) {
  const kit = loadout(s, owner);
  return `<h2>行囊 <small>${s.bag.length}/${capacity}</small></h2><div class="actions"><button data-do="extra" data-section="pick" data-key="pick">拾取规则</button><button data-do="extra" data-section="farmPage" data-key="farmPage">刷宝战报</button></div>${s.viewMatches ? "<p>只看 · " + condition(s) + "</p>" : ""}<div class="actions">${members.map((v, i) => (!i || s.bond[i - 1] ? button("owner", i, v, owner !== i) : "")).join("")}</div><p><b>${members[owner]} · ${equipped(s, owner).filter(Boolean).length}/10 件</b>　灵砂 ${s.dust}　攻击 +${kit.atk} · 防御 +${kit.def} · 暴击 +${kit.crit}%<br>每件仅供一人使用。转交会卸下原持有者的装备。推荐仅从闲置和本人装备中选择。法器起激活专效。同系两件攻击 +3，三件再触发两重专效。满包时高阶替换未锁定、未镶嵌、未穿戴的最低阶，其余化砂。自动锁定只影响新入囊装备。加工、兑换与追踪目标入囊自动锁定，满包无可替换项仍会化砂。</p>
<div class="actions">${button("recommend", 0, "一键推荐")}${button("strip", 0, "全部卸下")}${button("autoLock", 0, "自动锁定 · " + ["关", "图鉴", "仙器以上", "法器以上"][s.autoLock])}${button("filter", 0, s.salvage ? "自动分解 ≤ " + grades[s.salvage - 1] : "自动分解 · 关")}</div>
${wardrobePanel(s, kit.matching)}<p>指定洗炼每次消耗 3 灵砂，只替换所选词条并自动锁定。快洗更换末条属性，重铸升一品，镶嵌每级 +1 基础属性。破甲按首领额外伤害计算。</p>
${s.bag.length ? "" : "<p>击败普通敌群有机会掉落，首领必掉。</p>"}
${kit.sets.map((count, i) => (count >= 2 ? "<p>✦ " + families[i] + " " + count + " 件 · 攻击 +3 " + setText(i, count) + (count >= 3 ? " · " + gearEffects[i] + " ×2" : "") + "</p>" : "")).join("")}
<div class="actions">${["全部", ...parts, "已穿", "已锁"].map((v, i) => button("category", i, v, category !== i)).join("")}</div>
${s.bag
  .filter((g) => !s.viewMatches || matches(s, g))
  .filter(
    (g) =>
      !category ||
      (category === parts.length + 2
        ? g.locked
        : category === parts.length + 1
          ? wearer(s, g.id) === owner
          : g.slot === category - 1),
  )
  .sort((a, b) => b.grade - a.grade || b.id - a.id)
  .map((g) => {
    const holder = wearer(s, g.id),
      on = holder === owner;
    const old = s.bag.find((x) => x.id === equipped(s, owner)[g.slot]);
    const delta = score(g, owner) - (old ? score(old, owner) : 0);
    return `<article class="treasure ${on ? "worn" : ""}"><b style="color:${["#ddd", "#9bfa93", "#85cdff", "#d7abff", "#ffc362", "#ff9595", "#ffdf87"][g.grade]}">${title(g)} ${g.locked ? "◆" : ""} #${g.id}</b><p>${holder >= 0 ? members[holder] + "持有" : "闲置"} · 评分差 ${delta > 0 ? "+" : ""}${delta}<br>${parts[g.slot]} · ${bonuses[mainStat[g.slot]]} +${intrinsic(g)}　${g.mods.map((m) => bonuses[Math.floor(m / 10)] + " +" + (m % 10)).join(" · ")}</p>
${g.grade >= 3 ? "<p>✦ " + gearEffects[g.family] + (g.grade === 6 ? " ×2" : "") + "</p>" : ""}
${gearPanel(s, g, on)}<div class="actions">${entry(g)}${compareLink(g.id)}${button("don", g.id, on ? "卸下" : holder >= 0 ? "转交" : "佩戴")}${button("lock", g.id, g.locked ? "解锁" : "锁定")}${button("scrap", g.id, "分解", holder < 0 && !g.locked && !reserved(s, g.id))}${g.mods.length ? button("selectMod", g.id, washing === g.id ? "收起洗炼" : "指定洗炼") : ""}${button("reroll", g.id, "快洗末条 3", !!g.mods.length && s.dust >= 3)}${button("recast", g.id, "重铸 8", g.grade < 6 && s.dust >= 8)}${button("gem", g.id, "镶嵌 " + g.gem + "/3 · 5", g.gem < 3 && s.dust >= 5)}</div>${washing === g.id ? `<p>选择要换掉的词条 · 每次 3 灵砂</p><div class="actions">${g.mods.map((m, i) => button("wash" + i, g.id, bonuses[Math.floor(m / 10)] + " +" + (m % 10) + " ↻", s.dust >= 3)).join("")}</div>` : ""}</article>`;
  })
  .join("")}`;
}
function pathPanel(s: State) {
  return (
    `<h2>修行流派</h2><div class="actions"><button data-do="extra" data-key="study" data-section="study">流派研修</button></div>` +
    "<p>可随时免费更换，切换清空连招。每项契合增强流派效果，最多四项。首领变招后受控普攻仍有半伤，重斩可完全打断。</p>" +
    pathsInfo
      .map(
        ([name, detail, link], i) =>
          `<article><b>${name}　${i ? "契合 " + resonance(s, i) + "/4" : ""}</b><p>${detail}<br>${link}</p>${button("path", i, i === s.path ? "修习中" : "切换", i !== s.path)}</article>`,
      )
      .join("")
  );
}
function profile(s: State, i: number) {
  const { atk, def, crit, hp, interval } = allyStats(s, i),
    r = s.allyRealm[i],
    level = s.allyLevel[i] + 1,
    ready = level === limitLevel(r);
  return `<div class="allyStats"><b>${professions[i]} · ${realms[r]}　Lv.${level}</b>
<p>${button("outfit", i + 1, "配装 · " + equipped(s, i + 1).filter(Boolean).length + "/10")}<br>气血 ${health(s, i)}/${hp}　攻击 ${atk}　防御 ${def}<br>暴击 ${crit}%　攻击间隔 ${(interval / 10).toFixed(1)} 秒</p>
${level === 45 ? "已飞升" : ready ? button("promote", i, "突破 · " + realmPrice(r) + " 铜", s.gold >= realmPrice(r)) : "历练 " + s.allyXP[i] + " / " + threshold(level - 1)}</div>`;
}
function lineup(s: State) {
  const ids = membersOnField(s);
  return `<article><b>阵法 · ${arrayNames[s.array]} ${formed(s) ? "已激活" : s.array ? "未成阵" : ""}</b><p>${demands[s.array]}。阵亡或换位后按存活站位重新判定。</p><div class="actions">${arrayNames.map((v, j) => button("array", j, v, j !== s.array)).join("")}</div></article><p>道友 ${ids.length - 1}/${maxAllies(s)} · 筑基、金丹各增一位。点头像换排，满排自动交换。</p><div class="lineup">${[
    0, 1,
  ]
    .map(
      (row) =>
        "<section><b>" +
        ["后排", "前排"][row] +
        "</b>" +
        ids
          .filter((id) => s.front[id] === row)
          .map((id) =>
            button(
              "row",
              id,
              '<i class="' +
                portrait(id ? id + 3 : look(s) - 1) +
                '"></i>' +
                members[id] +
                "<small>" +
                (id && !health(s, id - 1) ? "已阵亡" : "仇恨 " + s.threat[id]) +
                "</small>",
              ids.length > 1,
            ),
          )
          .join("") +
        "</section>",
    )
    .join(
      "",
    )}</div><p>近战优先前排高仇恨，红绫在前排可吸引火力。灯、剑灵优先后排，赤羽鹤追击残血。</p>`;
}
function war(s: State) {
  return `<h2>战法 · ${tiers[s.rank]}</h2>${soloIntro(s) ? `<div class="actions research">${button("soloChallenge", 0, s.soloChallenge ? "独行挑战已开启 · 改回基础" : "开启独行挑战")}</div><p>独行挑战启用进阶精英、首领化影和战场区域。组队或提高难度后自动开启。</p>` : ""}${battleBoard(s)}<p>切换难度会重开当前关，副本与十地中锁定。修为与基础铜钱按倍率结算，首领每档多给 1 铁和 2 砂。</p><div class="actions">${tiers.map((v, i) => button("difficulty", i, (i === s.rank ? "✓ " : "") + v + " ×" + rates[i] + (s.level < i * 2 ? " · " + realms[i * 2] + "开放" : " · " + s.best[i] + "/12"), !s.mode && s.rank !== i && s.level >= i * 2)).join("")}</div><article>玄将 · 第七关起、困难及以上或跨界战，半血召兵、32% 化影，每个分身增伤 8%，12% 狂暴。<br>双首领 · 已胜 ${s.twinWins} 场<p>地狱、天劫同时面对灵鹿与玄将。副首领每四轮治疗或重斩。双杀多给 10 砂，当前关越级奖励 ${bonusTiers(s) * 100} 铜、${bonusTiers(s) * 3} 砂。</p>${button("twin", 0, s.focusTwin ? "集火副首领" : "集火主首领")}</article><article><b>全队五行 · ${elementNote(s)}</b><p>金克木，木克土，土克水，水克火，火克金。克敌增伤 25%，受克减伤害输出 20%，敌方同理。无相不受克制，独立于灵根。</p><div class="actions">${phases.map((v, j) => button("element", j, (s.element === j ? "✓ " : "") + v, j !== s.element)).join("")}</div></article><details><summary>敌方词条 · 查看效果</summary><p>困难起每档随机多一条。嗜血回吸，分裂在死亡时生出两只小怪，禁疗减半，荆棘在反击时附加 5% 反伤，雷暴每三次命中波及全队，不灭以四分之一血复活一次，狂怒半血增伤，铁壁减伤，猎杀追击残血。首领不分裂。</p></details><details><summary>道友组合技 · 已发动 ${s.comboCount} 次</summary><p>两人同时存活并上阵，任一方攻击触发。每组独立冷却 10 秒。</p>${duetsIDs.map(([a, b], k) => `<p>${duets[k]} · ${notes[k]}<br>${members[a]} ＋ ${members[b]} · ${[a, b].every((id) => s.team.includes(id) && health(s, id - 1)) ? (s.comboCD[k] ? s.comboCD[k] / 10 + " 秒" : "就绪") : "未集齐"}</p>`).join("")}</details><article>精英带队 · ${roleSummary(s)}<p>直击盾卫绕过其保护，火修对其他目标只受 10% 盾卫减伤。噩梦起游刺配合额外增伤 4%～12%，与狂怒、雷暴互斥，体修和冰修免疫该增伤。先袭首轮增伤 12%，残阵失去随从后增伤 15%，护心首轮减伤 10%。还魂师在第 2 轮复活一名倒下的同伴（35% 血），禁疗可阻止。药师兼顾受伤随从。游刺绕后时二号位同步集火。部分编队由唤灵师替代咒师，第 3、6 轮补充一名 45% 血量的随从。第四关起第三波遭遇精英。绿标药师每轮治疗，紫标咒师每三轮延迟出手，金标盾卫减伤，红标游刺隔轮切后。夜幽兰优先突袭药师，唐紫烟施加三轮禁疗，毒修或中毒也能压制回复。</p></article><article><b>招式演化 · 每三层进一阶</b><p>${["破竹诀 · 裂空飞剑", "长春功 · 回元灵环", "凌云步 · 镇魔符阵"].map((v, i) => v + " × " + evolution(s.skill[i])).join("<br>")}</p></article><article><b>主角 · 出手间隔 ${heroInterval(s) / 10} 秒</b><p>凌云步、步履与经脉合计每四级缩短 0.1 秒，最低 0.8 秒。点击技能预约下一击，再点取消。自动施法优先半血回元、首领封招，再用裂空斩。</p><p>裂空斩 · 追加一次攻击，4 秒<br>回元诀 · 回复 25% 气血，8 秒<br>镇魔印 · 封招一次，6.5 秒</p></article>`;
}

import { plans } from "./marshal.ts";
import { issue, marked } from "./commands.ts";
import { unitRole } from "./rivals.ts";
import { roleSummary } from "./rivals.ts";
import { forecast } from "./battlefield.ts";
import { soloIntro, longReach } from "./formation.ts";
function battleBoard(s: State) {
  const choice = (key: string, i: number, label: string, active: boolean) =>
    `<button data-do="extra" data-key="${key}" data-i="${i}" aria-pressed="${active}">${active ? "✓ " : ""}${label}</button>`;
  return `<article><b>战术指令 · ${s.tauntTicks ? "嘲讽 · " + members[s.tauntId] : s.sealNext ? "已封招" : s.coverTicks ? "保护" + members[s.coverId] : "待命"}</b>
<div class="actions research">${button("cut", 0, s.cutCD ? "打断 " + (s.cutCD / 10).toFixed(1) + "s" : "打断", !s.cutCD && !s.sealNext)}${button("aim", 0, s.holdMain ? "✓ 主攻" : "主攻", marked(s) >= 0 || (!!s.directives[1] && !s.holdMain))}
${s.flank.map((v, i) => (v ? choice("aim", i + 1, unitRole(s, i) + " " + (i + 1) + " · " + v, marked(s) === i) : "")).join("")}</div>
<div class="actions research">${membersOnField(s)
    .filter((id) => !id || health(s, id - 1))
    .map(
      (id) =>
        button("coverUnit", id, "护 " + members[id], !s.orderCD) +
        (s.front[id] && s.team.some(Boolean)
          ? button("taunt", id, "嘲讽 " + members[id], !s.orderCD)
          : "") +
        (s.front[id] && s.team.some(Boolean)
          ? button("fallBack", id, "撤 " + members[id], !s.orderCD)
          : ""),
    )
    .join("")}</div>
<p>点敌人集火，数字为剩余气血。打断封住下一次出手，冷却 7.5 秒。撤退换至后排并清仇恨。受保护后排由前排拦截。撤退和保护减伤 45%，嘲讽锁敌，均持续 2.6 秒，共用冷却 ${s.orderCD ? (s.orderCD / 10).toFixed(1) : "4.5"} 秒。</p></article>
<details><summary>自动战术 · 已启用 ${s.directives.filter(Boolean).length}/5</summary><div class="actions research">${plans.map((v, i) => choice("direct", i, v, !!s.directives[i])).join("")}</div>
<p>手动点主攻后本波不再自动集火。每波开始按防御选前排，反击前优先救援再嘲讽，和手动指令共用冷却。救援血线</p><div class="actions research">${[3, 5, 7].map((n) => choice("safety", n, n * 10 + "%", s.safety === n)).join("")}</div></details>
<article><b>${forecast(s) || "无地形"} · 战场布阵 · ${arrayNames[s.array]}</b><div class="actions research">${membersOnField(
    s,
  )
    .map((id) =>
      button(
        "deploy",
        id,
        members[id] +
          " · " +
          (s.front[id] ? "前" : "后") +
          (longReach(id) ? "远" : "近"),
        membersOnField(s).length > 1,
      ),
    )
    .join("")}</div>
<div class="actions research">${["常距", "紧阵", "远阵"].map((name, i) => choice("spacing", i, name, s.spacing === i)).join("")}</div>
<p>点角色换排。紧阵后排近攻 +15%、远攻 −5%，远阵远攻 +15%、近攻 −15%。前排不变。第五关起或困难以上，第三波及首领反击前结算光圈。蓝雷扣上限 3.5%（封招可免），红火扣当前 5%，紫雾扣已损 6%，绿泉回复上限 6%。雷、火、毒修对应地形伤害减半。</p></article>`;
}
