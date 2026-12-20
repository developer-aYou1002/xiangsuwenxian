import type { State } from "./world.ts";
export function town() {
  return {
    mode: 0,
    tower: 0,
    ruins: 0,
    sect: 0,
    quest: 0,
    encounter: 0,
    compact: false,
    music: false,
  };
}
export const sects = ["散修", "天剑门 · 攻击 +12", "玄武堂 · 防御 +6"];
export const quests = [
  "村长 · 清除三只拦路妖物",
  "药师 · 降服云关首领，进入栖霞峰",
  "铸剑师 · 抵达夜渡剑冢",
  "守关人 · 斩落末关玄将",
  "掌门 · 登塔十层",
  "仙使 · 飞升",
];
export const objectives = (s: State) => [
  s.kills >= 3,
  s.unlocked >= 4,
  s.unlocked >= 8,
  s.clears > 0,
  s.tower === 10,
  s.level === 8 || !!s.laps,
];
export const challenges = ["主线", "青竹秘境", "试炼塔"];
export function visit(s: State, key: string, i: number) {
  if (key === "claim" && s.quest === i && objectives(s)[i]) {
    s.quest++;
    s.gold += s.quest * 100;
    s.ore += s.quest;
    return true;
  }
  if (
    key === "sect" &&
    s.unlocked >= 1 &&
    [1, 2].includes(i) &&
    s.sect !== i &&
    s.gold >= 100
  ) {
    s.gold -= 100;
    s.sect = i;
    return true;
  }
  if (key === "market" && s.gold >= 150 && (i === 0 || i === 1)) {
    s.gold -= 150;
    if (i) s.herbs += 5;
    else s.ore += 2;
    return true;
  }
  if (
    key === "encounter" &&
    s.kills >= 10 * (s.encounter + 1) &&
    (i === 0 || i === 1)
  ) {
    s.encounter++;
    if (i) s.xp += 80;
    else s.ore += 3;
    return true;
  }
  return false;
}
export function validTown(s: State) {
  return (
    s.mode <= 2 &&
    s.sect <= 2 &&
    s.quest <= quests.length &&
    s.tower <= 10 &&
    s.encounter <= Math.floor(s.kills / 10) &&
    (!s.mode || s.unlocked >= 1) &&
    (s.mode !== 2 || s.raidTicks > 0 || s.climbing || s.tower < 10)
  );
}
