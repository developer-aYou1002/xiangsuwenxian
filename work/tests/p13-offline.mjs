import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { restore, backup, advance, limit } from "../../src/save.ts";
import { resolveLetter } from "../../src/personal.ts";
import { present } from "../../src/affection.ts";
import { forgeArm } from "../../src/heirlooms.ts";
import { vow } from "../../src/oaths.ts";
const s = restore(
  readFileSync(process.argv[2] ?? "work/tests/party-save.json", "utf8"),
);
for (const i of [0, 1, 2, 3]) {
  for (let j = 0; j < 4; j++) assert.ok(present(s, i, i));
  assert.ok(resolveLetter(s, i, "accept"));
}
s.paused = false;
advance(s, s.time + 180000);
for (const i of [0, 1, 2, 3]) {
  assert.ok(resolveLetter(s, i, i % 2 ? "stay" : "pursue"));
  assert.ok(forgeArm(s, i));
  assert.ok(vow(s, i, i ? 2 : 1));
}
const t = restore(backup(s));
const capped = restore(backup(s));
const result = advance(s, s.time + limit);
for (let j = 0; j < 8; j++) advance(t, t.time + 3600000);
assert.deepEqual(t, s);
assert.deepEqual(restore(backup(s)).vows, s.vows);
// 十六小时可能跨日，日常委托按真实日期刷新，离线战斗仍只计八小时。
const limited = advance(capped, capped.time + 2 * limit);
assert.equal(limited.seconds, 28800);
assert.deepEqual(limited, result);
assert.deepEqual(capped.vows, s.vows);
assert.deepEqual(capped.questWins, s.questWins);
console.log("8h OK", result);
