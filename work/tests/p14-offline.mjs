import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { advance, backup, restore, limit } from "../../src/save.ts";
import { bid } from "../../src/auction.ts";
import { fly, sign, remaining, here } from "../../src/roam.ts";
import { gather } from "../../src/forage.ts";
import { enlist } from "../../src/frontier.ts";
const s = restore(
  readFileSync(process.argv[2] ?? "work/tests/party-save.json", "utf8"),
);
s.paused = false;
function seek(kind) {
  if (sign(s, 0) !== kind)
    advance(
      s,
      s.time + 100 * (remaining(s) + 900 * ((kind - sign(s, 0) + 9) % 10)),
    );
  assert.equal(sign(s, 0), kind);
}
seek(0);
assert.ok(enlist(s, 0));
advance(s, s.time + 40000);
assert.equal(s.kings, 1);
seek(5);
assert.ok(bid(s, 0, 1200));
const split = restore(backup(s));
const result = advance(s, s.time + limit);
for (let i = 0; i < 8; i++) advance(split, split.time + limit / 8);
assert.deepEqual(split, s);
assert.equal(s.escrow, 0);
assert.equal(s.lastPrice, 1200);
seek(6);
const timber = s.timber;
assert.ok(gather(s, 0, 1));
assert.ok(fly(s, 1));
const away = restore(backup(s));
advance(away, away.time + 12000);
assert.ok(here(away, 1));
assert.equal(away.timber, timber + 12);
assert.equal(advance(away, away.time + limit * 2).seconds, 28800);
assert.equal(restore(backup(away)).timber, timber + 12);
console.log("御剑、采集、拍卖、八小时分段一致", result);
