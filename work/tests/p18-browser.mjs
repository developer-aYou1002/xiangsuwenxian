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
  await click(p, ".destinations [data-key=adventures]");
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
  await enter(p);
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
const start = (p) => click(p, "[data-key=weeklyStart]");
const road = async (p, risk = 0) => {
  const b = p.locator("[data-key=weeklyRoad]").nth(risk);
  if (p.viewportSize().width <= 320) await b.tap();
  else await b.click();
};
const skip = async (p, seconds = 40) => {
  await p.evaluate((seconds) => (window.jump += 1000 * seconds), seconds);
  await p.waitForFunction(() => {
    const s = JSON.parse(localStorage.getItem("wenxian.local.1"));
    return s.fork || !s.venture;
  });
};
try {
  let file = "work/tests/party-save.json";
  const url =
    process.env.GAME_URL ||
    pathToFileURL(process.argv[2] || "dist/index.html").href;
  if (process.argv[3]) {
    const old = await open(1120, pathToFileURL(process.argv[3]).href, file);
    await close(old);
    await click(old, "#settings");
    const save = old.waitForEvent("download");
    await click(old, "[data-do=export]");
    file = output + "/previous18.json";
    await (await save).saveAs(file);
    await old.close();
  }
  for (const width of [1120, 320]) {
    const p = await open(width, url, file);
    assert.equal((await read(p)).departures, 0);
    await shot(p, "week18");
    await start(p);
    const week = (await read(p)).runWeek;
    await road(p, 1);
    await p.waitForTimeout(300);
    await p
      .locator("canvas")
      .first()
      .screenshot({ path: output + "/march18" + width + ".png" });
    await p.reload();
    await p.waitForSelector("canvas");
    assert.equal((await read(p)).venture, 8);
    await click(p, "#pause");
    await skip(p);
    await shot(p, "route18");
    const supplies = (await read(p)).rations;
    await act(p, "weeklyUse", 1);
    assert.equal((await read(p)).rations, supplies - 1);
    await road(p);
    await skip(p, 7 * 86400);
    assert.equal((await read(p)).runWeek, week);
    for (let k = 0; k < 3; k++) {
      await road(p);
      await skip(p);
    }
    await click(p, "#pause");
    const won = await read(p);
    assert.equal(won.weeklyWins, 1);
    assert.equal(won.wonWeek, week);
    await enter(p);
    await start(p);
    assert.ok((await read(p)).runWeek > week);
    await road(p);
    await click(p, "#pause");
    await skip(p);
    await act(p, "weeklyExit");
    assert.equal((await read(p)).outcome, 3);
    await click(p, "[data-key=weeklyLog]");
    await shot(p, "journal18");
    assert.match(await p.innerText("dialog"), /首通灵玉/);
    await close(p);
    await click(p, "#pause");
    await click(p, "#directory");
    await click(p, ".destinations [data-key=looks]");
    await act(p, "wearCrest", (week % 4) + 1);
    assert.equal((await read(p)).wornCrest, (week % 4) + 1);
    await p
      .locator(".crestRack")
      .evaluate((el) => el.scrollIntoView({ block: "center" }));
    await shot(p, "crest18");
    await close(p);
    await p.reload();
    await p.waitForSelector("canvas");
    await p.waitForTimeout(650);
    assert.equal((await read(p)).wornCrest, (week % 4) + 1);
    await p
      .locator("canvas")
      .first()
      .screenshot({ path: output + "/worn18" + width + ".png" });
    await p.close();
  }
  assert.deepEqual(errors, []);
  console.log("P18 Chrome OK");
} finally {
  await browser.close();
}
