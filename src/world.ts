import { housemates } from "./housemates.ts";
import { pasture } from "./pasture.ts";
import { herbBeds } from "./herbBeds.ts";
import { pond } from "./pond.ts";
import { furnishings } from "./interior.ts";
import { homestead } from "./yard.ts";
import { journal } from "./warJournal.ts";
import { crests } from "./crests.ts";
import { provisions } from "./provisions.ts";
import { casualties } from "./casualties.ts";
import { expedition } from "./expedition.ts";
import { unison, coolUnion, fuseHit } from "./unison.ts";
import { riding, swordHit } from "./riding.ts";
import { variants } from "./variants.ts";
import { nursery } from "./nursery.ts";
import { pact } from "./pact.ts";
import { envoys } from "./envoys.ts";
import { campaign, retaliate } from "./campaign.ts";
import { fiefs } from "./fiefs.ts";
import { regiment } from "./regiment.ts";
import { quality as graphicsOptions } from "./quality.ts";
import { mixer } from "./soundscape.ts";
import { absence } from "./away.ts";
import { mentoring } from "./guide.ts";
import { shortcuts } from "./hub.ts";
import { policy, marshal } from "./marshal.ts";
import {
  commands,
  coolCommands,
  marked,
  sideTarget,
  covered,
} from "./commands.ts";
import { resolveField } from "./battlefield.ts";
import { divine, blessingOf, arrow, mirror } from "./divine.ts";
import { court, palacePrize } from "./court.ts";
import { union, serve } from "./union.ts";
import { manor, produce } from "./manor.ts";
import { mandate } from "./mandate.ts";
import { laws, law } from "./laws.ts";
import { backlash, beyond, accessible, rewardGate } from "./beyond.ts";
import { wayfarers } from "./wayfarers.ts";
import { forage, harvest } from "./forage.ts";
import { auction, closeLot } from "./auction.ts";
import { finds } from "./finds.ts";
import { frontier, clash, victory } from "./frontier.ts";
import { roam } from "./roam.ts";
import { allyRobes } from "./allyRobes.ts";
import { oaths } from "./oaths.ts";
import { heirlooms } from "./heirlooms.ts";
import { personal, accompany } from "./personal.ts";
import { affection } from "./affection.ts";
import { farm } from "./farm.ts";
import { pickup } from "./pickup.ts";
import { gearArt } from "./gearArt.ts";
import {
  umbral,
  darkStrike,
  hasDark,
  endure,
  frozenCrit,
  siphon,
} from "./umbral.ts";
import { pressure, punish, exploit } from "./pressure.ts";
import { review, archive, record } from "./review.ts";
import { drills } from "./drills.ts";
import { decks } from "./decks.ts";
import { orders } from "./orders.ts";
import { infusion, fuse } from "./infusion.ts";
import { branches } from "./branches.ts";
import { peddler } from "./peddler.ts";
import { moon, moonStart, canHunt, moonLoot } from "./moon.ts";
import { smith, implementBonus } from "./smith.ts";
import { pastime } from "./pastime.ts";
import { cycles, canCycle, gifts } from "./cycles.ts";
import { raidEnd, raidStart, invasion } from "./invasion.ts";
import { tally, bounties } from "./bounties.ts";
import { boon, honors } from "./honors.ts";
import { merits } from "./merits.ts";
import { bestHit, finishRank, boards } from "./boards.ts";
import { spire, spiritIndex, towerTier, gateHit } from "./spire.ts";
import { blades } from "./blades.ts";
import { protection } from "./protection.ts";
import { fragments } from "./fragments.ts";
import { tracking, relicBook } from "./relicBook.ts";
import { settlement } from "./settlement.ts";
import { mountain } from "./mountain.ts";
import { garden } from "./garden.ts";
import { guild } from "./guild.ts";
import { layout } from "./layout.ts";
import { labyrinth } from "./labyrinth.ts";
import { fronts } from "./fronts.ts";
import { siege, siegeTick } from "./surge.ts";
import { lordHit } from "./landlords.ts";
import { errands, track } from "./errands.ts";
import { secrets, omen, weaken } from "./secrets.ts";
import { tribute, sealBonus, collectLocal } from "./tribute.ts";
import { atlas, terrain, lands, route, openLand } from "./atlas.ts";
import { domain, incarnate, shelter } from "./domain.ts";
import { ordeal, begin, resolveTrial } from "./ordeal.ts";
import { rites, crystals } from "./rites.ts";
import { cultivation, need, gate, insight } from "./realms.ts";
import { amplify, deflect, arrays } from "./arrays.ts";
import { coolPairs, protect, combos } from "./combos.ts";
import { dual, twinLimit, twinBlow, deal, bonusTiers, twins } from "./twins.ts";
import { attune, elements } from "./elements.ts";
import {
  rollMods,
  afterStrike,
  affixHit,
  restrictHealing,
  has,
  affixes,
} from "./affixes.ts";
import { rates, hpScale, atkScale, difficulty } from "./difficulty.ts";
import { elite, enemySupport, screen, raid, rivals } from "./rivals.ts";
import { readyHero, heroInterval, activate, heroSkills } from "./heroSkills.ts";
import { wearDown, wardrobeState } from "./wardrobe.ts";
import { perform, creation } from "./creation.ts";
import { legends } from "./legends.ts";
import { hunt, missions } from "./missions.ts";
import { capture, beasts, lineage } from "./beasts.ts";
import { pulse, guard, treasures } from "./treasures.ts";
import { teamLifeDelta, closeBattle, enemyLife, metrics } from "./metrics.ts";
import { prepare } from "./tactics.ts";
import { tactics } from "./tactics.ts";
import { coordinated, pincer } from "./rivals.ts";
import { reachHit, formation, focus, provoke } from "./formation.ts";
import { allyStats, growth, earn } from "./followers.ts";
import { fightState, rest, act, injure } from "./squad.ts";
import { journey } from "./journey.ts";
import { traits, training, strike } from "./training.ts";
import { town } from "./town.ts";
import { racks, inventory, drop, loadout } from "./loot.ts";
import { pathHit, mitigate, paths } from "./paths.ts";
import {
  encounter,
  records,
  absorb,
  transition,
  retaliation,
  sealed,
} from "./chiefs.ts";
export const foes = [
  "竹叶精",
  "暮影狼",
  "引魂灯",
  "镇关灵鹿",
  "苔岩傀",
  "赤羽鹤",
  "断剑灵",
  "无首玄将",
];
export const areas = ["云关古道", "栖霞峰", "夜渡剑冢"];
export const realms = [
  "凡人",
  "武者",
  "宗师",
  "炼气",
  "筑基",
  "金丹",
  "元婴",
  "化神",
  "飞升",
];
export const arts = ["破竹诀", "长春功", "凌云步"];
export const slots = ["兵器", "衣甲", "佩饰"];
export const items = [
  ["竹节杖", "青藤杖", "寒玉杖", "伏龙杖"],
  ["粗布衫", "流云衣", "玄鳞甲", "天蚕袍"],
  ["平安结", "绿松石", "白鹿佩", "太虚印"],
];
export const quality = ["凡品", "良品", "上品", "仙品"];
export const stages = [
  [0, 1, 2, 3],
  [1, 2, 4, 3],
  [2, 4, 5, 3],
  [4, 5, 6, 7],
  [1, 5, 4, 3],
  [2, 0, 6, 7],
  [4, 1, 5, 3],
  [6, 5, 4, 7],
  [2, 6, 0, 3],
  [5, 1, 6, 7],
  [4, 6, 5, 3],
  [5, 4, 6, 7],
];
export const last = stages.length - 1;
export function fresh() {
  return {
    version: 1,
    ...records(),
    ...paths(),
    ...inventory(Date.now()),
    ...racks(),
    flank: [9, 9, 0, 0],
    groupSize: 3,
    wins: 0,
    ...journey(),
    ...tactics(),
    ...metrics(),
    ...treasures(),
    ...beasts(),
    ...missions(),
    ...legends(),
    ...creation(),
    ...wardrobeState(),
    ...heroSkills(),
    ...rivals(),
    ...difficulty(),
    ...affixes(),
    ...elements(),
    ...twins(),
    ...combos(),
    ...arrays(),
    ...cultivation(),
    ...rites(),
    ...ordeal(),
    ...domain(),
    ...atlas(),
    ...tribute(),
    ...secrets(),
    ...errands(),
    ...siege(),
    ...fronts(),
    ...labyrinth(),
    ...layout(),
    ...guild(),
    ...housemates(),
    ...pasture(),
    ...herbBeds(),
    ...pond(),
    ...furnishings(),
    ...homestead(),
    ...journal(),
    ...crests(),
    ...provisions(),
    ...casualties(),
    ...expedition(),
    ...unison(),
    ...riding(),
    ...lineage(),
    ...variants(),
    ...nursery(),
    ...pact(),
    ...envoys(),
    ...campaign(),
    ...fiefs(),
    ...regiment(),
    ...garden(),
    ...mountain(),
    ...settlement(),
    ...relicBook(),
    ...tracking(),
    ...fragments(),
    ...protection(),
    ...blades(),
    ...spire(),
    ...boards(),
    ...merits(),
    ...honors(),
    ...bounties(),
    ...invasion(),
    ...cycles(),
    ...pastime(),
    ...smith(),
    ...moon(),
    ...peddler(),
    ...branches(),
    ...infusion(),
    ...orders(),
    ...decks(),
    ...drills(),
    ...review(),
    ...pressure(),
    ...umbral(),
    ...gearArt(),
    ...pickup(),
    ...farm(),
    ...affection(),
    ...personal(),
    ...heirlooms(),
    ...oaths(),
    ...allyRobes(),
    ...roam(),
    ...frontier(),
    ...finds(),
    ...auction(),
    ...forage(),
    ...wayfarers(),
    ...beyond(),
    ...laws(),
    ...mandate(),
    ...manor(),
    ...union(),
    ...court(),
    ...divine(),
    ...growth(),
    ...formation(),
    ...commands(),
    ...policy(),
    ...shortcuts(),
    ...mentoring(),
    ...absence(),
    ...mixer(),
    ...graphicsOptions(),
    ...fightState(),
    ...training(),
    ...town(),
    time: Date.now(),
    stage: 0,
    unlocked: 0,
    wave: 0,
    hp: 100,
    enemy: 30,
    gold: 0,
    xp: 0,
    level: 0,
    kills: 0,
    deaths: 0,
    clears: 0,
    turn: 0,
    phase: 0,
    worn: [0, 0, 0],
    found: [0, 0, 0],
    forge: [0, 0, 0],
    skill: [0, 0, 0],
    auto: true,
    paused: false,
    sound: false,
    numbers: true,
  };
}
export type State = ReturnType<typeof fresh>;
export const zone = (s: State) => Math.floor(terrain(s) / 4);
export const boss = (s: State) => s.wave === 3;
export const monster = (s: State) =>
  s.nightRun || s.raidTicks ? 7 : route(s, stages)[s.wave];
export function stats(s: State) {
  const kit = loadout(s),
    seals = sealBonus(s);
  const [weapon, armor, jewel] = s.worn.map((tier, i) => tier * 2 + s.forge[i]);
  return {
    atk:
      10 +
      kit.atk +
      6 * s.office +
      6 * law(s, 0) +
      s.keepsakes[0] * 4 +
      implementBonus(s, 0) +
      s.talents[0] * 5 +
      boon(s, 0) +
      seals[0] +
      (s.sect === 1 ? 12 : 0) +
      traits(s).power +
      s.level * 6 +
      insight(s) +
      Math.min(20, s.inscriptions) +
      s.elixirPower +
      weapon * 3 +
      s.skill[0] * 4,
    hp:
      100 +
      seals[1] +
      50 * s.office +
      s.keepsakes[2] * 30 +
      traits(s).life +
      implementBonus(s, 2) +
      s.talents[2] * 30 +
      s.level * 30 +
      armor * 18 +
      s.skill[1] * 20,
    def:
      kit.def +
      3 * s.office +
      5 * law(s, 1) +
      s.keepsakes[1] * 3 +
      implementBonus(s, 1) +
      s.talents[1] * 3 +
      boon(s, 1) +
      seals[2] +
      (s.sect === 2 ? 6 : 0) +
      traits(s).guard +
      armor +
      s.level * 2 +
      Math.floor(s.skill[1] / 2),
    crit: Math.min(
      80,
      5 +
        4 * law(s, 2) +
        boon(s, 2) +
        seals[3] +
        kit.crit +
        jewel * 3 +
        s.skill[2] * 4,
    ),
  };
}
export function danger(s: State) {
  if (s.raidTicks)
    return { hp: 150000, atk: Math.round(68 * atkScale[s.rank]) };
  const rank = s.portal
    ? 9 + s.portal * 1.5
    : s.mode === 2
      ? towerTier(s)
      : terrain(s) +
        (s.region ? Math.max(0, s.region - 5) * 0.85 : 0) +
        (s.mode === 1 ? 2 : 0);
  const scale =
    (1 + rank * 0.65 + rank ** 2 * 0.055) *
    (s.mode === 2 ? 1 : 1 + rank * 0.016);
  return {
    hp: Math.round(
      (boss(s)
        ? s.palace
          ? 180
          : clash(s) === 0
            ? 240
            : 120
        : 30 + s.wave * 6) *
        scale *
        hpScale[s.rank] *
        (1 + Math.max(0, terrain(s) - 3) * 0.008),
    ),
    atk: Math.round(
      (boss(s) ? (clash(s) === 0 ? 17 * 1.4 : 17) : 6 + s.wave) *
        (1 + rank * 0.38) *
        atkScale[s.rank],
    ),
  };
}
export function guardCount(s: State) {
  return boss(s)
    ? s.phaseBoss
      ? monster(s) === 3
        ? 3
        : 2
      : 0
    : clash(s) === 0
      ? 4
      : 2 + zone(s);
}
export function guardHP(s: State) {
  if (boss(s))
    return Math.ceil(danger(s).hp * (monster(s) === 3 ? 0.035 : 0.055));
  return Math.ceil(danger(s).hp * (0.3 + 0.03 * zone(s)));
}
export function spawn(s: State) {
  Object.assign(s, encounter());
  s.holdMain = false;
  s.markSide = s.coverTicks = s.coverId = s.tauntTicks = s.tauntId = 0;
  s.breach = 0;
  s.coat = 0;
  s.reacted = 0;
  s.swing = 0;
  s.lastSwing = 0;
  s.delayed = false;
  s.blockHeal = 0;
  s.rivalTurn = 0;
  rollMods(s);
  s.twin = twinLimit(s);
  s.twinRound = 0;
  s.threat.fill(0);
  s.focused = 0;
  s.hardCut = s.sealNext = false;
  s.charges = 0;
  s.rebound = 0;
  s.groupSize = 1 + guardCount(s);
  const hp = guardHP(s);
  s.flank = [0, 1, 2, 3].map((i) => (i < guardCount(s) ? hp : 0));
}
export function volley(s: State, i: number) {
  return (
    s.flank[i] > 0 &&
    ((s.turn + i) % 2 === 0 || (pincer(s) && (i === 1 || i === 3)))
  );
}
export function rearLimit(s: State) {
  return s.skill[0] >= 6 && s.wave < 2
    ? Math.floor(danger({ ...s, wave: s.wave + 1 }).hp * 0.75)
    : 0;
}
export { need, gate };
export function breakthrough(s: State, replay = false) {
  const n = need(s);
  if (s.venture || s.trial || s.raidTicks || s.nightRun) return false;
  if (s.level === 8) return replay && begin(s, stats(s));
  if (!n || s.xp < n || s.unlocked < gate(s) || s.jade < crystals(s))
    return false;
  if (s.level >= 5) return begin(s, stats(s));
  promote(s);
  return true;
}
function promote(s: State) {
  if (s.level === 8) return;
  s.pill = false;
  s.sigil = 0;
  const n = need(s);
  s.jade -= crystals(s);
  s.xp -= n;
  if (s.level === 7 && s.late < 4) s.late++;
  else {
    s.level++;
    s.late = 0;
  }
  s.hp = stats(s).hp;
  return true;
}
export type Upgrade = "forge" | "skill";
export const cost = (s: State, type: Upgrade, i: number) =>
  s[type][i] === 12
    ? 0
    : (type === "forge" ? 18 : 25) * (1 + s[type][i]) ** 2 +
      Math.max(0, s[type][i] - 6) ** 2 * 12;
export function improve(s: State, type: Upgrade, i: number) {
  const price = cost(s, type, i);
  if (!price || s.gold < price) return false;
  const old = stats(s).hp;
  s.gold -= price;
  s[type][i]++;
  s.hp += stats(s).hp - old;
  return true;
}
export function equip(s: State, i: number, tier: number) {
  if (
    !Number.isInteger(tier) ||
    tier < 0 ||
    tier > s.found[i] ||
    s.found[i] === undefined
  )
    return false;
  s.worn[i] = tier;
  s.hp = Math.min(s.hp, stats(s).hp);
  return true;
}
export function explore(s: State, i: number) {
  if (s.trial || s.mode || !openLand(s, i)) return false;
  return travel(s, s.stage, 3, i + 1);
}
export function travel(
  s: State,
  to: number,
  result = 3,
  region = 0,
  fieldRound = 0,
) {
  if (region && (!openLand(s, region - 1) || s.mode)) return false;
  if (
    s.venture ||
    s.trial ||
    !Number.isInteger(to) ||
    to < 0 ||
    to > s.unlocked
  )
    return false;
  if (s.raidTicks && result !== 3) raidEnd(s);
  wearDown(s);
  s.raidTicks = 0;
  if (result === 1) finishRank(s);
  archive(s, result);
  closeBattle(s, result);
  s.escaped = false;
  s.flameTicks = s.ghosts = 0;
  s.climbing = false;
  s.nightRun = 0;
  s.mode = 0;
  if (region !== s.region) s.target = 0;
  s.palace = 0;
  s.portal = 0;
  s.fieldRound = fieldRound;
  s.region = region;
  s.stage = to;
  s.wave = 0;
  s.poison = 0;
  s.pierced = 0;
  s.phase = 0;
  s.enemy = danger(s).hp;
  spawn(s);
  rest(s);
  s.barrier = s.bastion = 0;
  s.hp = stats(s).hp;
  return true;
}
export function cycle(s: State, i: number) {
  if (!canCycle(s) || !Number.isInteger(i) || !gifts[i]) return false;
  s.laps++;
  s.talents[i]++;
  s.level = s.late = s.xp = s.rank = s.fieldArt = s.echoAt = s.resolve = 0;
  return travel(s, 0);
}
export function enterGate(s: State, j: number, palace = false) {
  if (palace && (j % 3 !== 2 || (j + 1) / 3 > s.office)) return false;
  if (!accessible(s, j) || s.region || s.mode || !travel(s, s.stage))
    return false;
  s.mode = 1;
  s.portal = j + 1;
  if (palace) {
    s.wave = 3;
    s.palace = (j + 1) / 3;
  }
  s.enemy = danger(s).hp;
  spawn(s);
  return true;
}
export function moonGate(s: State) {
  if (s.nightRun) return travel(s, s.stage);
  if (!canHunt(s) || !travel(s, s.stage)) return false;
  moonStart(s);
  s.mode = 1;
  s.wave = 3;
  spawn(s);
  s.enemy = danger(s).hp;
  return true;
}
export function raidGate(s: State) {
  if (s.raidTicks) return travel(s, s.stage);
  if (
    !s.unlocked ||
    s.region ||
    s.mode ||
    s.venture ||
    s.trial ||
    !travel(s, s.stage)
  )
    return false;
  raidStart(s);
  s.mode = 2;
  s.wave = 3;
  spawn(s);
  s.enemy = danger(s).hp;
  return true;
}
export function climb(s: State) {
  if (
    !s.clears ||
    s.mode ||
    s.region ||
    s.venture ||
    s.trial ||
    !s.unlocked ||
    !travel(s, s.stage)
  )
    return false;
  s.climbing = true;
  s.mode = 2;
  s.wave = 3;
  spawn(s);
  s.enemy = danger(s).hp;
  return true;
}
export function challenge(s: State, mode: number) {
  if (
    s.venture ||
    s.trial ||
    s.region ||
    !s.unlocked ||
    ![1, 2].includes(mode) ||
    s.mode ||
    (mode === 2 && s.tower >= 10)
  )
    return false;
  travel(s, s.stage);
  s.mode = mode;
  if (mode === 2) s.wave = 3;
  spawn(s);
  s.enemy = danger(s).hp;
  return true;
}
export type Event = {
  actor?: number;
  side?: number;
  target?: number;
  type: "hit" | "hurt" | "win" | "lose" | "finish";
  amount: number;
  critical?: boolean;
  loot?: string;
  gear?: string;
  beast?: string;
  trial?: string;
};
function reward(s: State): Event {
  s.phase = 0;
  const chief = boss(s);
  const { luck, insight } = traits(s);
  const value = Math.ceil(
    ((terrain(s) + 1) * (chief ? 20 : 5) + insight) * rates[s.rank],
  );
  s.poison = 0;
  if (chief) {
    s.jade += 1 + zone(s);
    s.ore += 1 + zone(s) + s.rank;
    s.dust += s.rank * 2;
    if (!s.mode && !s.region)
      s.best[s.rank] = Math.max(s.best[s.rank], s.stage + 1);
  }
  if (s.wins % 2 === 1) s.herbs += 1 + s.cave;
  if ((s.kills * 37) % 100 < luck) s.ore++;
  if (chief) {
    const extra = bonusTiers(s);
    s.dust += extra * 3 + (dual(s) ? 10 : 0);
    s.gold += extra * 100;
    if (dual(s)) {
      s.twinWins++;
      hunt(s, monster(s) === 3 ? 7 : 3);
    }
  }
  s.kills += s.groupSize + Number(dual(s));
  s.wins++;
  const xp = value * (s.auraUntil > s.elapsedTicks ? 2 : 1);
  tally(s, [
    1,
    s.groupSize + Number(dual(s)),
    Number(chief),
    xp * (s.clears && s.level === 7 ? 3 : 1),
    0,
    value * 2,
  ]);
  if (!s.region || !chief) hunt(s, monster(s));
  s.xp += xp * (s.clears && s.level === 7 ? 3 : 1);
  serve(s, chief);
  accompany(s, chief);
  earn(s, xp);
  s.gold += value * 2;
  const msg: Event = {
    type: "win",
    ...(chief && (dual(s) || bonusTiers(s))
      ? {
          trial:
            (dual(s) ? "双首领 +10 砂 " : "") +
            (bonusTiers(s)
              ? "越级 +" +
                bonusTiers(s) * 100 +
                " 铜 +" +
                bonusTiers(s) * 3 +
                " 砂"
              : ""),
        }
      : {}),
    amount: value,
    gear: drop(s, chief, monster(s)),
    beast: s.region && chief ? undefined : capture(s, monster(s)),
  };
  track(s);
  const local = collectLocal(s);
  if (local) msg.trial = [msg.trial, local].filter(Boolean).join(" · ");
  // 每三次击败敌人轮换掉落部位，重复装备自动折算铜钱，背包只保留各品阶一件。
  if (s.wins % 3 === 0) {
    const i = (s.wins / 3 - 1) % 3;
    if (s.found[i] <= zone(s)) {
      s.found[i]++;
      msg.loot = items[i][s.found[i]];
    } else s.gold += value;
  }
  if (chief) {
    if (s.region) {
      const i = s.region - 1;
      const known = omen(s, i);
      s.conquests[i]++;
      const found = !known && omen(s, i);
      const outcome = victory(s);
      msg.trial =
        lands[i] +
        " ×" +
        s.conquests[i] +
        " · " +
        [msg.trial, outcome].filter(Boolean).join(" · ") +
        (found ? " · 发现奇遇" : "");
      travel(
        s,
        s.stage,
        1,
        s.auto && !s.target ? Math.min(lands.length, s.region + 1) : s.region,
      );
      return msg;
    }
    if (s.palace) {
      msg.trial = palacePrize(s);
      travel(s, s.stage, 1);
      return msg;
    }
    if (s.portal) {
      const j = s.portal - 1;
      msg.trial = rewardGate(s);
      travel(s, s.stage, 1);
      if (s.repeatGate) enterGate(s, j);
      return msg;
    }
    if (s.nightRun) {
      msg.trial = moonLoot(s);
      travel(s, s.stage, 1);
      return msg;
    }
    if (s.climbing) {
      const special = spiritIndex(s) >= 0;
      const floor = ++s.peak;
      const dust = special ? 30 : 3;
      const coins = 100 + floor * 50;
      s.dust += dust;
      s.gold += coins;
      msg.trial = "无尽塔 " + floor + " 层 · 铜钱 +" + coins + " 灵砂 +" + dust;
      travel(s, s.stage, 1);
      if (s.chainTower) climb(s);
      return msg;
    }
    if (s.mode) {
      if (s.mode === 1) {
        s.ruins++;
        s.herbs += 12;
        s.ore += 4;
        msg.trial = "青竹秘境 · 药草 +12 玄铁 +4";
      } else {
        s.tower++;
        s.gold += s.tower * 250;
        s.ore += s.tower;
        msg.trial =
          "试炼塔 " +
          s.tower +
          " 层 · 铜钱 +" +
          s.tower * 250 +
          " 玄铁 +" +
          s.tower;
      }
      travel(s, s.stage, 1);
      return msg;
    }
    if (s.stage === last) {
      s.clears++;
      msg.type = "finish";
    }
    s.unlocked = Math.min(last, Math.max(s.unlocked, s.stage + 1));
    travel(s, s.auto ? Math.min(s.stage + 1, last) : s.stage, 1);
  } else {
    if (hasDark(s, 7)) s.ghosts = Math.min(3, s.ghosts + 1);
    s.wave++;
    s.totals[0] += s.pierced;
    s.enemy = danger(s).hp - s.pierced;
    spawn(s);
    s.pierced = 0;
    s.hp = Math.min(stats(s).hp, s.hp + Math.ceil(stats(s).hp * 0.35));
  }
  return msg;
}
function clockStep(s: State) {
  if (s.uniteCD) coolUnion(s);
  s.elapsedTicks++;
  if (s.warWins && s.counterAt.some((t) => t && t <= s.elapsedTicks))
    retaliate(s);
}
// 一个逻辑步长为 100 毫秒。接敌、命中、反击与下一次起手在相同时间线上，离线也走同样的规则。
export function tick(s: State): Event | undefined {
  if (s.paused) return;
  produce(s);
  if (s.cropDue) harvest(s);
  if (s.bidRound) closeLot(s);
  if (s.venture) {
    clockStep(s);
    siegeTick(s);
    return;
  }
  if (s.trial) {
    clockStep(s);
    if (resolveTrial(s)) promote(s);
    return;
  }
  const gold = s.gold,
    xp = s.xp;
  const event = combatStep(s);
  record(s, event);
  if (s.raidTicks) {
    if (s.raidTicks === 1 || !s.hp || !s.enemy)
      travel(s, s.stage, s.hp ? 1 : 2);
    else s.raidTicks--;
  }
  s.farmTicks++;
  s.farmGold += Math.max(0, s.gold - gold);
  s.farmXp += Math.max(0, s.xp - xp);
  return event;
}
function combatStep(s: State) {
  if (!has(s, 2)) return step(s);
  const hp = s.hp,
    wounds = s.wounds.slice(),
    old = s.totals.slice();
  const e = step(s);
  if (!e || e.type === "hit" || e.type === "hurt")
    restrictHealing(s, hp, wounds, old);
  return e;
}
export const trainingStep = (s: State) => step(s, true);
function step(s: State, dummy = false): Event | undefined {
  if (s.flameTicks) s.flameTicks--;
  clockStep(s);
  s.duration++;
  if (s.breach) s.breach--;
  coolPairs(s);
  coolCommands(s);
  s.phase++;
  prepare(s, () => stats(s).hp);

  // 首领出手节奏独立于主角攻速，蓄力与重斩不会被快速攻击跳过。
  if (boss(s) && s.phase === 7) {
    s.round++;
    s.casting = false;
    s.interrupted = false;
  }
  if (!dummy && (s.phase === 1 || s.phase === 14) && s.directives.some(Boolean))
    marshal(s, stats(s), monster(s));
  const ready = readyHero(s);
  if (s.hp && s.team.some(Boolean)) {
    const ally = act(
      s,
      () => stats(s).hp,
      () => danger(s).hp,
      monster(s) === 3,
      ready,
    );
    if (ally) return ally;
  }
  if (ready) {
    s.swing = heroInterval(s) - Number(s.delayed);
    s.delayed = false;
    s.lastSwing = s.elapsedTicks;
    tally(s, [0, 0, 0, 0, 1, 0]);
    const before = enemyLife(s),
      life = teamLifeDelta(s);
    const hp = s.hp,
      priorHealing = s.totals[s.front.length],
      hero = stats(s);
    const critical = (++s.turn * 37) % 100 < hero.crit || frozenCrit(s);
    const active = activate(s, hero.hp, hero.atk, danger(s).hp);
    const kit = loadout(s);
    const [fire, , storm, heal, general] = kit.special;
    const extra =
      (critical ? storm * 9 : 0) +
      (s.turn % 5 === 0 ? fire * 18 : 0) +
      (boss(s) ? general * 6 + kit.pierce : 0);
    const blessing = pulse(s, 0, hero.hp);
    const base =
      fuseHit(s, hero.atk, hero.hp) +
      swordHit(s, hero.atk) +
      incarnate(s, hero.atk) +
      active +
      blessing.damage +
      extra +
      strike(s, hero.atk * (critical ? 2 : 1), hero.hp);
    const { amount: raw, area } = pathHit(s, base, critical, hero.hp, kit.sets);
    const art = perform(s, critical, hero.hp);
    const reaction = fuse(s, hero.hp, hero.atk);
    art.hit += reaction.hit;
    art.area += reaction.area;
    const chief = boss(s),
      deer = monster(s) === 3;
    const armor =
      chief && !deer ? Math.max(0, Math.ceil(raw * 0.1) - kit.pierce) : 0;
    const strikeDamage = darkStrike(
      s,
      kit.dark,
      hero.atk,
      exploit(
        s,
        reachHit(
          s,
          0,
          amplify(
            s,
            0,
            attune(s, screen(s, raw + art.hit + arrow(s, hero.atk))),
          ),
        ),
      ),
    );
    const damage = chief
      ? Math.floor(
          (strikeDamage * (100 + 8 * law(s, 3) + 12 * blessingOf(s, 3))) / 100,
        )
      : strikeDamage;
    const amount =
      chief && marked(s) < 0 && !(s.twin && (s.focusTwin || !s.enemy))
        ? absorb(s, damage - armor, kit.pierce, true)
        : damage;
    s.hp = Math.min(
      hero.hp,
      s.hp + heal * 2 + Math.floor((amount * Math.min(25, kit.drain)) / 100),
    );
    if (kit.dark.includes(4)) {
      // 魔修献祭提前记入治疗列，以抵消净气血变化中的支出。禁疗仍应支付这笔代价。
      const sacrifice = s.totals[s.front.length] - priorHealing;
      s.hp = siphon(hp - sacrifice, amount, hero.hp);
    }
    s.pierced = Math.min(rearLimit(s), s.pierced + Math.floor(amount / 2));
    const target = sideTarget(s);
    const sweep =
      Math.ceil(hero.atk * blessingOf(s, 2) * 0.45) +
      art.area +
      blessing.area +
      area +
      Math.floor(
        amount * Math.min(1, kit.splash / 100 + 0.38 + s.skill[0] * 0.06),
      );
    s.flank.forEach((hp, i) => {
      s.flank[i] = Math.max(
        0,
        hp -
          (i === target
            ? amount
            : sweep +
              (kit.dark.includes(3) ? Math.ceil(hero.atk * 0.7 ** i) : 0)),
      );
    });
    provoke(s, 0, amount);
    if (target < 0) deal(s, amount);
    bestHit(s, 0, before - enemyLife(s));
    s.totals[0] += before - enemyLife(s);
    s.totals[s.front.length] += teamLifeDelta(s) - life;
    afterStrike(s, danger(s).hp, before - enemyLife(s));
    if (chief) transition(s, deer, danger(s).hp);
    if (
      !s.twin &&
      !s.enemy &&
      !s.flank.some(Boolean) &&
      (s.phase < 12 || s.phase > 16)
    )
      s.phase = 12;
    return {
      type: "hit",
      ...(target >= 0 ? { side: target } : {}),
      amount,
      critical,
    };
  }
  if (s.phase === 16) {
    if (dummy) {
      s.hardCut = s.sealNext = false;
      return;
    }
    if (!s.twin && !s.enemy && !s.flank.some(Boolean)) return reward(s);
    resolveField(s, stats(s).hp);
    const defender = incomingTarget(s);
    s.focused = defender;
    const defense = defender ? allyStats(s, defender - 1).def : stats(s).def;
    s.threat[defender] = Math.floor(s.threat[defender] / 2);
    const guards = s.flank.filter((_, i) => volley(s, i)).length;
    const incoming =
      (s.enemy ? Math.max(1, danger(s).atk - defense) : 0) +
      guards *
        Math.max(
          1,
          Math.ceil(danger(s).atk * 0.32) - Math.floor(defense * 0.3),
        );
    const frost = loadout(s).special[1];
    const rawHit = boss(s)
      ? (s.enemy
          ? lordHit(
              s,
              retaliation(
                s,
                monster(s) === 3,
                danger(s).hp,
                s.nightRun && s.round % 3 === 0
                  ? Math.ceil(incoming * 1.5)
                  : incoming,
                frost,
              ),
              danger(s),
            )
          : 0) + twinBlow(s, danger(s).atk, defense, sealed(s, frost))
      : sealed(s, frost)
        ? 0
        : coordinated(s, incoming);
    const hit = covered(
      s,
      defender,
      mirror(
        s,
        protect(
          s,
          deflect(
            s,
            defender,
            guard(
              s,
              defender,
              attune(
                s,
                affixHit(
                  s,
                  shelter(
                    s,
                    weaken(
                      s,
                      gateHit(
                        s,
                        backlash(
                          s,
                          punish(s, rawHit),
                          s.portal ? danger(s).hp : 0,
                        ),
                      ),
                    ),
                  ),
                  danger(s).hp,
                ),
                true,
              ),
            ),
          ),
        ),
      ),
    );
    if (hit && boss(s) && clash(s) === 4 && s.enemy) {
      const max = danger(s).hp;
      s.inner = Math.max(0, s.inner - 15);
      s.enemy = Math.min(max, s.enemy + Math.ceil(max * 0.06));
    }
    if (!elite(s) && s.blockHeal) s.blockHeal--;
    if (elite(s)) enemySupport(s, danger(s).hp, !!rawHit, guardHP(s));
    s.hardCut = s.sealNext = false;
    if (defender) return injure(s, defender, hit, true);
    const amount = endure(
      s,
      (s.turn * 53) % 100 < traits(s).dodge ? 0 : mitigate(s, hit),
    );
    s.totals[2 * s.front.length] += Math.min(amount, s.hp);
    if (amount >= s.hp) {
      s.portalLoss =
        boss(s) && s.portal ? (s.palace ? 12 + s.palace : s.portal) : 0;
      s.lostTo = s.region && boss(s) ? 8 + s.region : monster(s) + 1;
      s.finalHit = amount;
      s.lossRound = s.round;
      s.leftPct = Math.ceil((100 * s.enemy) / danger(s).hp);
    }
    s.hp = Math.max(0, s.hp - amount);
    return { type: "hurt", amount };
  }
  if (s.phase === 19) {
    if (s.hp === 0) {
      s.deaths++;
      travel(s, s.stage, 2, s.region);
      return { type: "lose", amount: 0 };
    }
    s.phase = 6;
  }
}

export const incomingTarget = (s: State) =>
  focus(s, has(s, 8) ? 5 : raid(s) ? 2 : monster(s), stats(s).hp);
