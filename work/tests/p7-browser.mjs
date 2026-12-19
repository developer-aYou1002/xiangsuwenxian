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
    await key(p, "catalog");
    assert.match(await p.locator("dialog").innerText(), /天枢帝/);
    await view(p, "catalog" + width);
    await key(p, "track", 0);
    assert.equal((await read(p)).target, 1);
    await click(p, "#pause");
    await skip(p, 90);
    await click(p, "#pause");
    assert.ok((await read(p)).conquests[0] > 1);
    await key(p, "catalog");
    await key(p, "track", 0);
    assert.equal((await read(p)).target, 0);
    await key(p, "catalog");
    assert.ok(await p.locator('[data-key="track"][data-i="38"]').isDisabled());
    await click(p, ".close");
    await key(p, "catalog");
    assert.match(await p.locator("dialog").innerText(), /套装追加/);
    await click(p, ".close");
    await key(p, "catalog");
    assert.match(await p.locator("dialog").innerText(), /专属残片/);
    await click(p, ".close");
    await key(p, "stash");
    const item = (await read(p)).bag.find((g) => g.mods.length >= 2);
    await key(p, "selectMod", item.id);
    await key(p, "wash0", item.id);
    const changed = (await read(p)).bag.find((g) => g.id === item.id);
    assert.notEqual(changed.mods[0], item.mods[0]);
    assert.deepEqual(changed.mods.slice(1), item.mods.slice(1));
    await click(p, ".close");
    await key(p, "stash");
    await key(p, "autoLock", 0);
    assert.equal((await read(p)).autoLock, 1);
    await key(p, "category", 12);
    await view(p, "locked" + width);
    await p.locator("dialog").evaluate((d) => (d.scrollTop = d.scrollHeight));
    await click(p, ".close");
    await key(p, "catalog");
    assert.equal(await p.locator("dialog").evaluate((d) => d.scrollTop), 0);
    await click(p, ".close");
    await key(p, "looks");
    const blade = (await read(p)).blades.indexOf(1) + 1;
    assert.ok(blade);
    await key(p, "blade", blade);
    await view(p, "blades" + width);
    await click(p, ".close");
    assert.equal((await read(p)).blade, blade);
    await p.waitForTimeout(300);
    await view(p, "sword" + width);
    await key(p, "team");
    await key(p, "treasures");
    await key(p, "refine", 8);
    await key(p, "bindNew", 8);
    assert.equal((await read(p)).destiny[2], 9);
    await view(p, "forge" + width);
    await click(p, ".close");
    await click(p, "#pause");
    await skip(p, 5);
    await click(p, "#pause");
    assert.equal((await read(p)).destiny[2], 9);
    await p.close();
  }
  assert.deepEqual(errors, []);
  console.log("P7 Chrome OK");
} finally {
  await browser.close();
}
