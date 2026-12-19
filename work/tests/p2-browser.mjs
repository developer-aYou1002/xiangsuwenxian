import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import { mkdir } from "node:fs/promises";
const output = "work/results";
await mkdir(output, { recursive: true });
const local = pathToFileURL(resolve("dist/index.html")).href;
const browser = await chromium.launch(
  process.env.BROWSER_BIN
    ? { executablePath: process.env.BROWSER_BIN }
    : { channel: "chrome" },
);
const errors = [];
async function open(width, height, url = local) {
  const p = await browser.newPage({
    viewport: { width, height },
    isMobile: width < 700,
    hasTouch: width <= 768,
  });
  p.setDefaultTimeout(4500);
  p.on("console", (m) => {
    if (["error", "warning"].includes(m.type()))
      errors.push(m.text().slice(0, 180));
  });
  p.on("pageerror", (e) => errors.push(String(e)));
  p.on("requestfailed", (r) => errors.push(r.url().slice(0, 90)));
  // 只加速系统时钟，角色数据全部通过自然战斗和界面操作获得。
  await p.addInitScript(() => {
    const start = Date.now.bind(Date);
    window.extra = 0;
    Date.now = () => start() + window.extra;
  });
  await p.goto(url);
  await p.waitForSelector("canvas");
  await p.waitForTimeout(800);
  return p;
}
async function skip(p, seconds) {
  await p.evaluate((n) => (window.extra += n * 1000), seconds);
  await p.waitForTimeout(200);
}
async function view(p, name) {
  const ok = await p.evaluate(
    () => document.documentElement.scrollWidth <= window.innerWidth,
  );
  assert.ok(ok, "横向溢出 " + name);
  if (await p.locator("dialog").isVisible())
    assert.ok(
      await p.locator("dialog").evaluate((d) => d.scrollWidth <= d.clientWidth),
      "面板溢出 " + name,
    );
  await p.screenshot({ path: output + "/" + name + ".png", fullPage: true });
}
async function read(p) {
  return p.evaluate(() => JSON.parse(localStorage.getItem("wenxian.local.1")));
}
async function click(p, q) {
  await p.locator(q).first().click();
}
try {
  for (const width of [1120, 320]) {
    const p = await open(width, 850);
    await click(p, "#settings");
    p.once("dialog", (d) => d.accept());
    await p.setInputFiles("#restore", "work/tests/party-save.json");
    const key = (k, i) =>
      click(
        p,
        '[data-key="' +
          k +
          '"]' +
          (i === undefined ? "" : '[data-i="' + i + '"]'),
      );
    const close = () => click(p, "dialog .close");
    await key("team");
    await key("swap", 0);
    await key("missions");
    await key("send", 0);
    await key("accept", 7);
    await close();
    await click(p, "#pause");
    await skip(p, 1810);
    await click(p, "#pause");
    await key("town");
    await key("missions");
    await key("collect");
    await key("return", 0);
    await view(p, "jobs" + width);
    await close();
    assert.equal((await read(p)).returned, 1);
    assert.equal((await read(p)).solved, 1);
    await key("home");
    await key("beasts");
    await key("hatch", 7);
    await key("follow", 7);
    await close();
    await key("team");
    for (let j = 0; j < 8; j++) {
      await key("story", j);
      await key("story", j);
    }
    for (let j = 1; j < 4; j++) await key("swap", j);
    for (let j = 8; j < 12; j++) await key("swap", j);
    await view(p, "legends" + width);
    await close();
    await click(p, "#pause");
    await skip(p, 10);
    await p.waitForTimeout(900);
    await view(p, "newParty" + width);
    await click(p, "#pause");
    await p.reload();
    await p.waitForSelector("canvas");
    const roster = await read(p);
    assert.deepEqual(roster.team, [9, 10, 11, 12]);
    assert.ok(roster.attacks.slice(8).some(Boolean));
    await key("arts");
    await key("creation");
    await key("combine", 0);
    await key("write", 0);
    await view(p, "creation" + width);
    await close();
    await click(p, "#pause");
    await skip(p, 20);
    await click(p, "#pause");
    assert.ok((await read(p)).invocations > 0);
    await key("stash", 0);
    await key("recommend");
    await key("category", 11);
    const ids = (await read(p)).outfit.filter(Boolean);
    assert.ok(ids.length >= 6);
    for (const id of ids.slice(0, 6)) await key("mark", id);
    await key("polish", ids[0]);
    await key("record", 0);
    await key("strip");
    await key("apply", 0);
    assert.deepEqual((await read(p)).outfit.filter(Boolean), ids);
    assert.ok((await p.locator("dialog").innerText()).includes("已激活"));
    await view(p, "sets" + width);
    await close();
    await key("town");
    await key("challenge", 1);
    await click(p, "#pause");
    await skip(p, 60);
    await click(p, "#pause");
    assert.equal(
      (await read(p)).bag.find((g) => g.id === ids[0]).durability,
      90,
    );
    await key("stash", 0);
    await key("category", 11);
    await key("repair", ids[0]);
    await close();
    await p.reload();
    await p.waitForSelector("canvas");
    const final = await read(p);
    assert.equal(final.bag.find((g) => g.id === ids[0]).durability, 100);
    assert.equal(final.presets.filter(Boolean).length, ids.length);
    await p.close();
  }
  assert.deepEqual(errors, []);
  console.log("P2 Chrome OK");
} finally {
  await browser.close();
}
