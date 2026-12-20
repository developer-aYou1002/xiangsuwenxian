import { housemates, validHousemates } from "./housemates.ts";
import { pasture, validPasture } from "./pasture.ts";
import { herbBeds, validBeds } from "./herbBeds.ts";
import { pond, validPond } from "./pond.ts";
import { furnishings, validFurnishings } from "./interior.ts";
import { homestead, validHomestead } from "./yard.ts";
import { journal, validJournal } from "./warJournal.ts";
import { crests, validCrests } from "./crests.ts";
import { provisions, validProvisions } from "./provisions.ts";
import { casualties, validCasualties } from "./casualties.ts";
import { expedition, validExpedition } from "./expedition.ts";
import { unison, validUnison } from "./unison.ts";
import { riding, validRiding } from "./riding.ts";
import { variants, validVariants } from "./variants.ts";
import { nursery, validNursery } from "./nursery.ts";
import { pact, validPact } from "./pact.ts";
import { envoys, validEnvoys } from "./envoys.ts";
import { campaign, validCampaign } from "./campaign.ts";
import { fiefs, validFiefs } from "./fiefs.ts";
import { regiment, validRegiment } from "./regiment.ts";
import { quality, validQuality } from "./quality.ts";
import { mixer, validMix } from "./soundscape.ts";
import { absence, validAbsence } from "./away.ts";
import { mentoring } from "./guide.ts";
import { shortcuts, validPins } from "./hub.ts";
import { policy, validPolicy } from "./marshal.ts";
import { commands, validCommands } from "./commands.ts";
import { divine, validDivine } from "./divine.ts";
import { court, validCourt } from "./court.ts";
import { union, validUnion } from "./union.ts";
import { manor, validManor } from "./manor.ts";
import { mandate, validMandate } from "./mandate.ts";
import { laws, validLaws } from "./laws.ts";
import { beyond, validBeyond } from "./beyond.ts";
import { wayfarers, validWayfarers } from "./wayfarers.ts";
import { forage, validForage } from "./forage.ts";
import { auction, validAuction } from "./auction.ts";
import { finds, validFinds } from "./finds.ts";
import { frontier, validFrontier } from "./frontier.ts";
import { roam, validRoam } from "./roam.ts";
import { allyRobes, validAllyRobes } from "./allyRobes.ts";
import { oaths, validOaths } from "./oaths.ts";
import { heirlooms, validHeirlooms } from "./heirlooms.ts";
import { personal, validPersonal } from "./personal.ts";
import { affection, validAffection } from "./affection.ts";
import { farm, validFarm } from "./farm.ts";
import { pickup, validPickup } from "./pickup.ts";
import { gearArt, validGearArt } from "./gearArt.ts";
import { umbral, validUmbral } from "./umbral.ts";
import { pressure, validPressure } from "./pressure.ts";
import { review, validReview } from "./review.ts";
import { drills, validDrills } from "./drills.ts";
import { decks, validDecks } from "./decks.ts";
import { orders, validOrders } from "./orders.ts";
import { infusion, validInfusion } from "./infusion.ts";
import { branches, validBranches } from "./branches.ts";
import { peddler, validPeddler } from "./peddler.ts";
import { moon, validMoon } from "./moon.ts";
import { smith, validSmith } from "./smith.ts";
import { pastime, validPastime } from "./pastime.ts";
import { cycles, validCycles } from "./cycles.ts";
import { invasion, validInvasion } from "./invasion.ts";
import { rotate, bounties, validBounties } from "./bounties.ts";
import { honors, validHonors } from "./honors.ts";
import { merits, validMerits } from "./merits.ts";
import { boards, validBoards } from "./boards.ts";
import { spire, validSpire } from "./spire.ts";
import { blades, validBlades } from "./blades.ts";
import { protection, validProtection } from "./protection.ts";
import { fragments, validFragments } from "./fragments.ts";
import { tracking, relicBook, validBook } from "./relicBook.ts";
import { settlement, validSettlement } from "./settlement.ts";
import { mountain, validMountain } from "./mountain.ts";
import { garden, validGarden } from "./garden.ts";
import { guild, validGuild } from "./guild.ts";
import { layout, validLayout } from "./layout.ts";
import { labyrinth, validLabyrinth } from "./labyrinth.ts";
import { fronts, validFronts } from "./fronts.ts";
import { siege, validSiege } from "./surge.ts";
import { errands, validErrands } from "./errands.ts";
import { secrets, validSecrets } from "./secrets.ts";
import { tribute, validTribute } from "./tribute.ts";
import { atlas, validAtlas } from "./atlas.ts";
import { domain, validDomain } from "./domain.ts";
import { ordeal, validOrdeal } from "./ordeal.ts";
import { rites, validRites } from "./rites.ts";
import { cultivation, validCultivation } from "./realms.ts";
import { arrays, validArrays } from "./arrays.ts";
import { combos, validCombos } from "./combos.ts";
import { twins, validTwins } from "./twins.ts";
import { elements, validElements } from "./elements.ts";
import { affixes, validAffixes } from "./affixes.ts";
import { difficulty, validDifficulty } from "./difficulty.ts";
import { rivals, validRivals } from "./rivals.ts";
import { heroSkills, validSkills } from "./heroSkills.ts";
import { wardrobeState, validWardrobe } from "./wardrobe.ts";
import { creation, validCreation } from "./creation.ts";
import { expand, legends, validLegends } from "./legends.ts";
import { missions, validMissions } from "./missions.ts";
import { beasts, validBeasts, lineage, validLineage } from "./beasts.ts";
import { treasures, validTreasures } from "./treasures.ts";
import { metrics, validMetrics } from "./metrics.ts";
import { tactics, validTactics } from "./tactics.ts";
import { formation, validFormation } from "./formation.ts";
import { fightState, validFight } from "./squad.ts";
import { growth, validGrowth } from "./followers.ts";
import { records, validEncounter } from "./chiefs.ts";
import { paths } from "./paths.ts";
import { parts, racks, inventory, validBag } from "./loot.ts";
import { town, validTown } from "./town.ts";
import { training, validTraining } from "./training.ts";
import { journey, validJourney } from "./journey.ts";
import {
  guardHP,
  guardCount,
  rearLimit,
  fresh,
  stats,
  danger,
  tick,
  last,
  realms,
  type State,
  type Event,
} from "./world.ts";
export const key = "wenxian.local.1";
export const limit = 8 * 3600 * 1000;
export const backup = (s: State) => JSON.stringify(s);

function validNumbers(s: State) {
  const caps = {
    version: 1,
    path: 8,
    charges: 60,
    rebound: 10000,
    stage: s.unlocked,
    unlocked: last,
    wave: 3,
    phase: 18,
    level: realms.length - 1,
  };
  for (const [name, value] of Object.entries(caps)) {
    if (s[name as keyof typeof caps] > value) return false;
  }
  return (
    s.version === 1 &&
    validEncounter(s, danger(s).hp) &&
    (s.wave === 3
      ? s.groupSize === 1
      : s.groupSize === guardCount(s) + 1 ||
        (s.groupSize === 1 && !s.flank.some(Boolean))) &&
    s.pierced <= rearLimit(s) &&
    s.hp <= stats(s).hp &&
    s.enemy <= danger(s).hp &&
    s.flank.every((v, i) => v <= (i < guardCount(s) ? guardHP(s) : 0)) &&
    (s.hp > 0 || s.phase >= 16) &&
    (s.twin > 0 ||
      s.enemy > 0 ||
      s.flank.some(Boolean) ||
      (s.phase >= 12 && s.phase < 16))
  );
}
// 仅在存档入口校验，拒绝越界数值和不完整的旧格式。
export function restore(text: string): State {
  const s = JSON.parse(text);
  if (!s || typeof s !== "object" || Array.isArray(s))
    throw Error("存档格式无效");
  // 只补齐整组缺失的历史字段，部分丢失的存档交给校验拒绝。
  const { skin, matchGear, pierced, ...party } = journey();
  if (!("presets" in s) && Array.isArray(s.bag))
    for (const item of s.bag) {
      if (
        item &&
        typeof item === "object" &&
        !("mark" in item) &&
        !("durability" in item)
      )
        Object.assign(item, { mark: 0, durability: 100 });
    }
  if ("heroCD" in s && !("delayed" in s)) s.delayed = false;
  if ("bank" in s && !("timber" in s)) s.timber = 0;
  // P14 的四组首领账本各有 29 项。只迁移整套旧账本。
  if (!("portal" in s)) {
    const ledgers = [s.bossKills, s.bossKept, s.bossDark, s.bossRare];
    if (ledgers.every((a) => Array.isArray(a) && a.length === 29))
      for (const a of ledgers) a.push(...Array(16).fill(0));
  }
  const oldBlades = !("blades" in s);
  for (const group of [
    { skin },
    party,
    tactics(),
    metrics(),
    treasures(),
    beasts(),
    missions(),
    legends(),
    creation(),
    wardrobeState(),
    heroSkills(),
    rivals(),
    difficulty(),
    affixes(),
    elements(),
    twins(),
    combos(),
    arrays(),
    cultivation(),
    rites(),
    ordeal(),
    domain(),
    atlas(),
    tribute(),
    secrets(),
    errands(),
    siege(),
    fronts(),
    labyrinth(),
    layout(),
    guild(),
    housemates(),
    pasture(),
    herbBeds(),
    pond(),
    furnishings(),
    homestead(),
    journal(),
    crests(),
    provisions(),
    casualties(),
    expedition(),
    unison(),
    riding(),
    lineage(),
    variants(),
    nursery(),
    pact(),
    envoys(),
    campaign(),
    fiefs(),
    regiment(),
    garden(),
    mountain(),
    settlement(),
    relicBook(),
    tracking(),
    fragments(),
    protection(),
    blades(),
    spire(),
    boards(),
    merits(),
    honors(),
    bounties(),
    invasion(),
    cycles(),
    pastime(),
    smith(),
    moon(),
    peddler(),
    branches(),
    infusion(),
    orders(),
    decks(),
    drills(),
    review(),
    pressure(),
    umbral(),
    gearArt(),
    pickup(),
    farm(),
    affection(),
    personal(),
    heirlooms(),
    oaths(),
    allyRobes(),
    roam(),
    frontier(),
    finds(),
    auction(),
    forage(),
    wayfarers(),
    beyond(),
    laws(),
    mandate(),
    manor(),
    union(),
    court(),
    divine(),
    growth(),
    commands(),
    policy(),
    shortcuts(),
    mentoring(),
    absence(),
    mixer(),
    quality(),
    { spacing: 0 },
    (({ spacing, ...legacy }) => legacy)(formation()),
    fightState(),
    { pierced },
    training(),
    town(),
    { matchGear },
    inventory(s.time),
    racks(),
    paths(),
    records(),
  ]) {
    if (Object.keys(group).every((k) => !(k in s))) Object.assign(s, group);
  }
  if (!("flank" in s) && !("wins" in s)) {
    s.groupSize = 1;
    s.flank = [0, 0, 0, 0];
    s.wins = s.kills;
  }
  if (
    Array.isArray(s.outfit) &&
    s.outfit.length === 3 &&
    Array.isArray(s.racks) &&
    s.racks.every((n: number) => !n)
  )
    s.outfit.push(...Array(parts.length - 3).fill(0));
  if (Array.isArray(s.collected) && s.collected.length === 30)
    s.collected.push(...Array(9).fill(0));
  if (oldBlades && Array.isArray(s.bag) && Array.isArray(s.collected))
    s.blades = s.blades.map((_: number, i: number) =>
      Number(
        s.bag.some((g: any) => g?.slot === 0 && g.family === i) ||
          !!s.collected[(i - 5) * 3],
      ),
    );
  if (
    Array.isArray(s.refined) &&
    Array.isArray(s.pulseCount) &&
    s.refined.length === 8 &&
    s.pulseCount.length === 8
  ) {
    s.refined.push(0, 0, 0, 0);
    s.pulseCount.push(0, 0, 0, 0);
  }
  const schema = fresh();
  if (s.bond?.length === 12) expand(schema);
  const fields = Object.entries(schema);
  if (Object.keys(s).length !== fields.length) throw Error("存档版本不匹配");
  for (const [k, sample] of fields) {
    const v = s[k];
    if (k === "bag") continue;
    if (Array.isArray(sample)) {
      const cap =
        k === "spoils"
          ? 75
          : [
                "spellCD",
                "totals",
                "previous",
                "eggs",
                "aptitude",
                "due",
                "scrolls",
                "presets",
                "heroCD",
                "comboCD",
                "conquests",
                "goods",
                "runs",
                "swarm",
                "march",
                "assignUntil",
                "taxStart",
                "counterAt",
                "runLog",
                "feedDue",
                "careDue",
                "teaUntil",
                "bloomAt",
                "peaceUntil",
                "ripe",
                "shards",
                "hitBoard",
                "heightBoard",
                "timeBoard",
                "bountyProgress",
                "talents",
                "fish",
                "caught",
                "recentDrill",
                "priorDrill",
                "trailNow",
                "trailLast",
                "trailLost",
                "defeat",
                "awayBefore",
                "awayAfter",
                "lootGrades",
                "bossKills",
                "bossRare",
                "bossDark",
                "bossKept",
                "metAt",
                "passages",
                "stockpile",
                "workTicks",
                "credits",
                "contracts",
                "thrones",
                "threat",
                "wounds",
                "cooldown",
                "attacks",
                "racks",
                "allyXP",
                "allyLevel",
                "outfit",
              ].includes(k)
            ? 1e14
            : k === "flank"
              ? 100000
              : k === "team"
                ? schema.bond.length
                : k === "bond" || k === "relic"
                  ? 5
                  : ["found", "worn"].includes(k)
                    ? 3
                    : 12;
      if (
        !Array.isArray(v) ||
        (k === "team"
          ? v.length < 2 || v.length > 4
          : v.length !== sample.length) ||
        !v.every((n) => Number.isInteger(n) && n >= 0 && n <= cap)
      )
        throw Error("装备或功法数据异常");
    } else if (
      typeof v !== typeof sample ||
      (typeof v === "number" && (!Number.isSafeInteger(v) || v < 0 || v > 1e14))
    )
      throw Error("存档数据异常");
  }
  if (
    !validRegiment(s) ||
    !validFiefs(s) ||
    !validCampaign(s) ||
    !validEnvoys(s) ||
    !validPact(s) ||
    !validNursery(s) ||
    !validVariants(s) ||
    !validLineage(s) ||
    !validRiding(s) ||
    !validUnison(s) ||
    !validExpedition(s) ||
    !validCasualties(s) ||
    !validProvisions(s) ||
    !validCrests(s) ||
    !validJournal(s) ||
    !validHomestead(s) ||
    !validFurnishings(s) ||
    !validPond(s) ||
    !validBeds(s) ||
    !validPasture(s) ||
    !validHousemates(s) ||
    !validQuality(s) ||
    !validMix(s) ||
    !validAbsence(s) ||
    !validPins(s) ||
    !validPolicy(s) ||
    !validCommands(s) ||
    !validTactics(s) ||
    !validMetrics(s) ||
    !validTreasures(s) ||
    !validBeasts(s) ||
    !validMissions(s) ||
    !validLegends(s) ||
    !validCreation(s) ||
    !validWardrobe(s) ||
    !validSkills(s) ||
    !validRivals(s) ||
    !validDifficulty(s) ||
    !validAffixes(s) ||
    !validElements(s) ||
    !validTwins(s) ||
    !validCombos(s) ||
    !validArrays(s) ||
    !validCultivation(s) ||
    !validRites(s) ||
    !validOrdeal(s) ||
    !validDomain(s) ||
    !validAtlas(s) ||
    !validTribute(s) ||
    !validSecrets(s) ||
    !validErrands(s) ||
    !validSiege(s) ||
    !validFronts(s) ||
    !validLabyrinth(s) ||
    !validLayout(s) ||
    !validGuild(s) ||
    !validGarden(s) ||
    !validMountain(s) ||
    !validSettlement(s) ||
    !validBook(s) ||
    !validFragments(s) ||
    !validProtection(s) ||
    !validBlades(s) ||
    !validSpire(s) ||
    !validBoards(s) ||
    !validMerits(s) ||
    !validHonors(s) ||
    !validBounties(s) ||
    !validInvasion(s) ||
    !validCycles(s) ||
    !validPastime(s) ||
    !validSmith(s) ||
    !validMoon(s) ||
    !validPeddler(s) ||
    !validBranches(s) ||
    !validInfusion(s) ||
    !validOrders(s) ||
    !validDecks(s) ||
    !validDrills(s) ||
    !validReview(s) ||
    !validPressure(s) ||
    !validUmbral(s) ||
    !validGearArt(s) ||
    !validPickup(s) ||
    !validFarm(s) ||
    !validAffection(s) ||
    !validPersonal(s) ||
    !validHeirlooms(s) ||
    !validOaths(s) ||
    !validAllyRobes(s) ||
    !validRoam(s) ||
    !validFrontier(s) ||
    !validFinds(s) ||
    !validAuction(s) ||
    !validForage(s) ||
    !validWayfarers(s) ||
    !validBeyond(s) ||
    !validLaws(s) ||
    !validMandate(s) ||
    !validManor(s) ||
    !validUnion(s) ||
    !validCourt(s) ||
    !validDivine(s) ||
    !validBag(s) ||
    !validTown(s) ||
    !validTraining(s) ||
    !validGrowth(s) ||
    !validJourney(s) ||
    !validFormation(s) ||
    !validFight(s) ||
    !validNumbers(s) ||
    s.worn.some((v: number, i: number) => v > s.found[i])
  )
    throw Error("存档进度异常");
  return s;
}
// 只结算完整逻辑步，保留不足百毫秒的余量。超时部分一次性舍弃，暂停时同步时钟。
export function advance(s: State, now: number, emit?: (event: Event) => void) {
  const before = { gold: s.gold, kills: s.kills, xp: s.xp };
  const elapsed = Math.min(limit, Math.max(0, now - s.time));
  const steps = s.paused ? 0 : Math.floor(elapsed / 100);
  if (s.paused || now < s.time) s.time = now;
  else s.time = now - (elapsed % 100);
  for (let i = 0; i < steps; i++) {
    if (s.calendar) rotate(s, s.time - (steps - 1 - i) * 100);
    const e = tick(s);
    if (e) emit?.(e);
  }
  if (s.calendar) rotate(s, s.time);
  return {
    seconds: steps / 10,
    gold: s.gold - before.gold,
    kills: s.kills - before.kills,
    xp: s.xp - before.xp,
  };
}

type Store = Pick<Storage, "getItem" | "setItem">;
export function openSave(store: Store) {
  const raw = store.getItem(key);
  if (!raw) return { state: fresh(), warning: "" };
  try {
    return { state: restore(raw), warning: "" };
  } catch {
    // 先留存坏档，若存储已满则让调用方进入只读保护，避免把原存档冲掉。
    store.setItem(key + ".broken." + Date.now(), raw);
    const old = store.getItem(key + ".prev");
    if (old) {
      try {
        return { state: restore(old), warning: "存档异常，已恢复上一份存档" };
      } catch {}
    }
    return { state: fresh(), warning: "存档损坏，原数据已另存，可导入备份" };
  }
}
export function persist(store: Store, s: State) {
  const previous = store.getItem(key);
  if (previous) {
    let valid = false;
    try {
      restore(previous);
      valid = true;
    } catch {}
    if (valid) store.setItem(key + ".prev", previous);
  }
  store.setItem(key, backup(s));
}
