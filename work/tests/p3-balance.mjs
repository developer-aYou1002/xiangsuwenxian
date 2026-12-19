// 对照组与优化组都使用 P0 浏览器实测存档。只消耗档内已有资源。
import { readFileSync } from "node:fs";
import { restore, backup } from "../../src/save.ts";
import { travel, tick, improve } from "../../src/world.ts";
import { manage } from "../../src/loot.ts";
import { workshop } from "../../src/wardrobe.ts";
import { advanceAlly } from "../../src/followers.ts";
import { refine, bind } from "../../src/treasures.ts";
import { tiers } from "../../src/difficulty.ts";
import { configure } from "../../src/tactics.ts";
const raw = readFileSync(new URL("party-save.json", import.meta.url), "utf8");
function build(s) {
  s.array = 2;
  s.focusTwin = true;
  configure(s, "plan", 3);
  for (let i = 0; i < 4; i++) advanceAlly(s, i);
  for (const [owner, n] of [6, 1, 5, 0, 7].entries()) {
    manage(s, "recommend", 0, owner);
    for (let k = 0; k < 3; k++) refine(s, n);
    bind(s, owner, n);
  }
  for (const id of s.outfit) workshop(s, "mark", id, 0);
  for (let k = 0; k < 6; k++)
    for (let i = 0; i < 3; i++) improve(s, "skill", i);
}
for (const upgraded of [false, true]) {
  for (const [rank, name] of tiers.entries()) {
    let wins = 0,
      deaths = 0,
      first = [];
    for (let seed = 1; seed <= 20; seed++) {
      const s = restore(raw);
      if (upgraded) build(s);
      s.paused = false;
      s.autoCast = true;
      s.rank = rank;
      s.modSeed = seed * 17239;
      travel(s, 11);
      const n = s.clears,
        d = s.deaths;
      for (let i = 1; i <= 1200; i++) {
        const e = tick(s);
        if (e?.type === "finish" && s.clears === n + 1) first.push(i / 10);
        if (i % 47 === 0) restore(backup(s));
      }
      wins += s.clears - n;
      deaths += s.deaths - d;
    }
    first.sort((a, b) => a - b);
    const m = Math.floor(first.length / 2);
    console.log(upgraded ? "优化" : "原队", name, {
      wins,
      deaths,
      cleared: first.length,
      median: first.length
        ? (first[m] + first[Math.floor((first.length - 1) / 2)]) / 2
        : null,
    });
  }
}
