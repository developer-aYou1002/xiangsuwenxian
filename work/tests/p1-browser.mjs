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
    await key("tactics");
    await key("plan", 3);
    await key("brew");
    await key("rule", 0);
    await key("first", 1);
    assert.equal((await read(p)).strategy, 4);
    assert.equal((await read(p)).medicine, 1);
    await view(p, "tactics" + width);
    await close();
    await click(p, "#pause");
    await skip(p, 30);
    await click(p, "#pause");
    assert.ok((await read(p)).lastSpell.some(Boolean));
    await p.reload();
    await p.waitForSelector("canvas");
    assert.equal((await read(p)).strategy, 4);
    await key("team");
    await key("summary");
    assert.ok((await read(p)).previous.some(Boolean));
    assert.equal(await p.locator(".metrics tbody tr").count(), 10);
    await view(p, "report" + width);
    await close();
    await key("home");
    await key("treasures");
    for (let i = 0; i < 5; i++) {
      await key("refine", i);
      await key("bind", 9 * i);
    }
    await key("bind", 8);
    assert.deepEqual((await read(p)).destiny, [0, 1, 3, 4, 5]);
    await key("bind", 0);
    await key("bind", 9);
    await view(p, "treasureP1" + width);
    await close();
    await click(p, "#pause");
    await skip(p, 4);
    await view(p, "float" + width);
    await click(p, "#pause");
    await key("home");
    await key("beasts");
    await key("trap", 5);
    await close();
    await click(p, "#pause");
    await skip(p, 35);
    await click(p, "#pause");
    const save = await read(p);
    assert.ok(save.eggs[7]);
    assert.equal(save.eggs[5], 1);
    await key("home");
    await key("beasts");
    await key("hatch", 5);
    await key("evolve", 5);
    await key("follow", 5);
    await key("hatch", 7);
    await view(p, "beast" + width);
    await close();
    await click(p, "#pause");
    await skip(p, 2);
    await p.waitForTimeout(2800);
    await view(p, "squadP1" + width);
    await click(p, "#pause");
    await p.reload();
    await p.waitForSelector("canvas");
    const result = await read(p);
    assert.equal(result.spirit, 6);
    assert.equal(result.evolution[5], 1);
    assert.ok(result.aptitude[7] >= 50);
    await p.close();
  }
  assert.deepEqual(errors, []);
  console.log("P1 Chrome OK");
} finally {
  await browser.close();
}
