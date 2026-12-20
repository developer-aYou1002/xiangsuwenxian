import { restore, backup, advance } from "../../src/save.ts";
import { leisure } from "../../src/pastime.ts";
import { hatch } from "../../src/beasts.ts";
import { readFileSync, writeFileSync } from "node:fs";
function prepare() {
  const s = restore(readFileSync("work/tests/party-save.json", "utf8"));
  s.paused = false;
  for (let j = 0; j < 24; j++) {
    leisure(s, "lifeBegin", j < 20 ? 3 : 0);
    advance(s, s.time + 16000);
    assert.ok(leisure(s, "lifeTake", 0));
  }
  for (let i = 0; i < 8; i++) hatch(s, i);
  s.paused = true;
  const file = output + "/farm19.json";
  writeFileSync(file, backup(s));
  return file;
}
import { chromium } from "playwright-core";
import { pathToFileURL } from "node:url";
import { mkdir } from "node:fs/promises";
import assert from "node:assert/strict";
const output = "work/results";
await mkdir(output, { recursive: true });
const browser = await chromium.launch(
  process.env.BROWSER_BIN
    ? { executablePath: process.env.BROWSER_BIN }
    : { channel: "chrome" },
);
const errors = [];
const click = async (p, q) => {
  const target = p.locator(q).first();
  if (p.viewportSize().width < 600) await target.tap();
  else await target.click();
};
const act = (p, k, i = 0) =>
  click(p, `dialog [data-key="${k}"][data-i="${i}"]`);
const enter = async (p) => {
  await click(p, "#directory");
  await click(p, ".destinations [data-key=yard]");
};
const read = (p) =>
  p.evaluate(() => JSON.parse(localStorage.getItem("wenxian.local.1")));
async function open(width, url, file) {
  const p = await browser.newPage({
    viewport: { width, height: 860 },
    hasTouch: width < 600,
    isMobile: width < 600,
  });
  p.setDefaultTimeout(5500);
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => {
    if (["warning", "error"].includes(m.type()))
      errors.push(m.text().slice(0, 140));
  });
  p.on("requestfailed", (r) => errors.push(r.url().slice(0, 90)));
  await p.addInitScript(() => {
    const now = Date.now.bind(Date);
    window.jump = 0;
    Date.now = () => now() + window.jump;
  });
  await p.goto(url);
  await p.waitForSelector("canvas");
  await click(p, "#settings");
  p.once("dialog", (d) => d.accept());
  await p.setInputFiles("#restore", file);
  await p.waitForFunction(
    () => document.querySelector("#realm").textContent === "飞升",
  );

  return p;
}
async function shot(p, name) {
  const dialog = p.locator("dialog");
  assert.ok(
    await dialog.evaluate(
      (d) =>
        d.scrollWidth <= d.clientWidth &&
        document.documentElement.scrollWidth <= innerWidth,
    ),
    name,
  );
  await dialog.screenshot({
    path: output + "/" + name + p.viewportSize().width + ".png",
  });
}
const close = (p) => click(p, "dialog .close");
const tab = (p, key) => click(p, ".yard nav [data-key=" + key + "]");
const resetScroll = async (p) =>
  p.locator("dialog").evaluate((d) => (d.scrollTop = 0));
try {
  let file = process.env.YARD_FILE || prepare();
  const url =
    process.env.GAME_URL ||
    pathToFileURL(process.argv[2] || "dist/index.html").href;
  if (process.argv[3]) {
    const old = await open(1120, pathToFileURL(process.argv[3]).href, file);
    await click(old, "#settings");
    const save = old.waitForEvent("download");
    await click(old, "[data-do=export]");
    file = output + "/previous19.json";
    await (await save).saveAs(file);
    await old.close();
  }
  for (const width of [1120, 320]) {
    const p = await open(width, url, file);
    await enter(p);
    const original = await read(p);
    assert.equal(original.houseTier, 1);
    await act(p, "yardBuild");
    await act(p, "yardBuild");
    assert.equal((await read(p)).houseTier, 3);
    await click(p, ".site1");
    for (const [j, cell] of [6, 4, 1, 12, 3, 9, 7, 8].entries()) {
      if (j < 2)
        await click(p, ".collection [data-key=yardRoom" + (j + 1) + "]");
      else await act(p, "yardRoomCraft", j);
      await act(p, "yardRoomSet", 13 * j + cell);
      assert.equal((await read(p)).placedAt[j], cell);
    }
    await p.mouse.move(0, 0);
    await resetScroll(p);
    await shot(p, "room19");
    assert.ok(
      await p
        .locator(".floor .piece")
        .first()
        .evaluate(
          (e) => Math.abs(e.clientWidth / e.clientHeight - 4 / 3) < 0.08,
        ),
    );
    await tab(p, "yardPond");
    await act(p, "yardPondStock");
    await act(p, "yardPondFeed");
    await tab(p, "yardBed");
    for (let i = 0; i < 3; i++) {
      await act(p, "yardBedSow", 4 * i);
      await act(p, "yardBedWater", i);
    }
    await tab(p, "yardGuest");
    for (let i = 0; i < 3; i++) await act(p, "yardGuestIn", i);
    await act(p, "yardGuestTea", 1);
    assert.equal((await read(p)).warmth[1], 3);
    await tab(p, "yardPen");
    await act(p, "yardPenAdd", 7);
    await act(p, "yardPenFeed", 7);
    const before = await read(p);
    assert.equal(before.paused, true);
    await close(p);
    await click(p, "#pause");
    await p.evaluate(() => (window.jump += 96000));
    await p.waitForFunction(
      () =>
        JSON.parse(localStorage.getItem("wenxian.local.1")).elapsedTicks >=
        JSON.parse(localStorage.getItem("wenxian.local.1")).careDue[0],
    );
    await click(p, "#pause");
    await p.reload();
    await p.waitForSelector("canvas");
    await enter(p);
    assert.deepEqual((await read(p)).residents, [1, 2, 3]);
    await shot(p, "yardScene19");
    assert.ok(
      await p
        .locator(".sprout")
        .first()
        .evaluate((e) => e.clientWidth === e.clientHeight),
    );
    await tab(p, "yardPen");
    await act(p, "yardPenTake", 7);
    assert.equal(
      (await read(p)).aptitude[7],
      Math.min(before.aptitude[7] + 1, 100),
    );
    await tab(p, "yardBed");
    await shot(p, "garden19");
    for (let i = 0; i < 3; i++) await act(p, "yardBedPick", i);
    await tab(p, "yardPond");
    await act(p, "yardPondTake");
    const end = await read(p);
    assert.deepEqual(end.sprouts, [0, 0, 0]);
    assert.equal(end.feedDue[0], 0);
    assert.equal(end.stocked[0], 1);
    assert.equal(end.careDue[0], 0);
    console.log(width, "OK");
    await p.close();
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
