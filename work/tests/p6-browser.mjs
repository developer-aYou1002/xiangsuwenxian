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
const key = (p, k, i) =>
  click(
    p,
    '[data-key="' + k + '"]' + (i === undefined ? "" : '[data-i="' + i + '"]'),
  );
async function veteran(p) {
  await click(p, "#settings");
  p.once("dialog", (d) => d.accept());
  await p.setInputFiles("#restore", "work/tests/party-save.json");
  await p.waitForFunction(
    () => document.querySelector("#realm").textContent === "飞升",
  );
}
try {
  for (const width of [1120, 320]) {
    const p = await open(width, 850);
    await veteran(p);
    await key(p, "adventures");
    await key(p, "surge", 50);
    assert.equal((await read(p)).swarm.filter(Boolean).length, 50);
    await view(p, "surge" + width);
    await click(p, "#pause");
    await click(p, "#burst");
    await skip(p, 120);
    await click(p, "#pause");
    assert.equal((await read(p)).defended, 50);
    await key(p, "adventures");
    await key(p, "front", 3);
    await view(p, "wagon" + width);
    await click(p, "#pause");
    await skip(p, 100);
    await click(p, "#pause");
    assert.equal((await read(p)).runs[1], 1);
    await key(p, "adventures");
    await key(p, "delve");
    await view(p, "fork" + width);
    for (const i of [2, 3, 1]) {
      await key(p, "node", i);
      if (i === 1) await key(p, "barter", 1);
      await key(p, "tile", 1);
      await key(p, "tile", 3);
      await key(p, "tile", 3);
      await key(p, "pack", 1);
      await key(p, "pack", 3);
      await key(p, "pack", 3);
      if (i === 2) await view(p, "layout" + width);
      await key(p, "boon", 0);
      if (i === 2) await view(p, "terrain" + width);
      await click(p, "#pause");
      await skip(p, 60);
      if (i !== 1) {
        await p.waitForSelector("dialog[open]");
        await click(p, "dialog .close");
      }
      await click(p, "#pause");
      if (i !== 1) await click(p, "#routes");
    }
    assert.equal((await read(p)).inscriptions, 2);
    await key(p, "guild");
    await p.fill("#houseName", "听雪宗");
    const hall = (a, i = 0) =>
      click(p, '[data-act="' + a + '"][data-i="' + i + '"]');
    await hall("found");
    await hall("recruit");
    await hall("send", 0);
    await view(p, "hall" + width);
    const close = () => click(p, "dialog .close");
    await close();
    await click(p, "#pause");
    await skip(p, 31);
    await click(p, "#pause");
    await key(p, "guild");
    await hall("report");
    assert.equal((await read(p)).renown, 1);
    assert.equal((await read(p)).house, "听雪宗");
    await hall("facility", 1);
    await hall("plant", 0);
    await hall("plant", 3);
    await view(p, "farming" + width);
    const grow = async (n) => {
      await close();
      await click(p, "#pause");
      await skip(p, n);
      await click(p, "#pause");
      await key(p, "guild");
    };
    await grow(76);
    await hall("pick", 0);
    await hall("pick", 1);
    await hall("mix", 1);
    await grow(41);
    const xp = (await read(p)).xp;
    await hall("bottle");
    assert.equal((await read(p)).xp, xp + 300);
    await hall("facility", 2);
    await hall("buildWard");
    await hall("stance", 2);
    await view(p, "rampart" + width);
    await hall("guardHill");
    await view(p, "hill" + width);
    await click(p, "#pause");
    await skip(p, 120);
    await click(p, "#pause");
    assert.equal((await read(p)).defenses, 1);
    await p.close();
  }
  assert.deepEqual(errors, []);
  console.log("P6 桌面和触屏通过");
} finally {
  await browser.close();
}
