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
    await click(p, "#cast0");
    await click(p, "#autoCast");
    await click(p, "#pause");
    await skip(p, 20);
    await click(p, "#pause");
    assert.ok((await read(p)).casts > 1);
    await key("war");
    await view(p, "war" + width);
    await close();
    await key("war");
    await key("difficulty", 4);
    await close();
    assert.equal((await read(p)).rank, 4);
    await click(p, "#pause");
    await skip(p, 15);
    await click(p, "#pause");
    await view(p, "tier" + width);
    assert.equal((await read(p)).mods.toString(2).split("1").length, 5);
    assert.ok(await p.locator("#enemyMods").innerText());
    await key("war");
    await click(p, "dialog summary");
    await key("element", 1);
    assert.equal(
      await p
        .locator("dialog details")
        .first()
        .evaluate((d) => d.open),
      true,
    );
    await close();
    assert.equal((await read(p)).element, 1);
    await key("war");
    await key("twin");
    await close();
    assert.ok((await read(p)).focusTwin);
    await key("town");
    await key("challenge", 2);
    assert.ok((await read(p)).twin > 0);
    await p.waitForTimeout(200);
    await p.waitForTimeout(2500);
    await view(p, "twins" + width);
    await click(p, "#pause");
    await skip(p, 120);
    await click(p, "#pause");
    assert.ok((await read(p)).twinWins > 0);
    await key("team");
    await key("swap", 3);
    await key("story", 6);
    await key("story", 6);
    await key("swap", 10);
    await close();
    await click(p, "#pause");
    await skip(p, 12);
    await click(p, "#pause");
    assert.ok((await read(p)).comboCount > 0);
    await key("team");
    await key("array", 2);
    await view(p, "array" + width);
    await close();
    assert.equal((await read(p)).array, 2);
    await key("war");
    assert.match(await p.locator("dialog").innerText(), /裂空飞剑/);
    await close();
    await click(p, "#pause");
    await skip(p, 9);
    await p.waitForTimeout(2600);
    await view(p, "duet" + width);
    await p.close();
  }
  assert.deepEqual(errors, []);
  console.log("P3 Chrome OK");
} finally {
  await browser.close();
}
