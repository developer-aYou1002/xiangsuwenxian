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
try {
  for (const width of [1120, 320]) {
    const p = await open(width, 850);
    await key(p, "atlas");
    await key(p, "pin", 9);
    assert.ok(await p.isDisabled('[data-key="sail"]'));
    await key(p, "pin", 0);
    await view(p, "atlas" + width);
    await key(p, "sail");
    assert.equal((await read(p)).region, 1);
    await key(p, "atlas");
    await key(p, "homeward");
    assert.equal((await read(p)).region, 0);
    await click(p, "#settings");
    p.once("dialog", (d) => d.accept());
    await p.setInputFiles("#restore", "work/tests/party-save.json");
    await p.waitForFunction(
      () => document.querySelector("#realm").textContent === "飞升",
    );
    if ((await read(p)).auto) await click(p, "#auto");
    await key(p, "atlas");
    await key(p, "localAccept", 0);
    await key(p, "sail");
    await click(p, "#pause");
    await skip(p, 120);
    await click(p, "#pause");
    await key(p, "atlas");
    const n = (await read(p)).goods[0];
    assert.ok(n >= 4);
    await key(p, "deliver", 0);
    assert.equal((await read(p)).quests[0], 2);
    await view(p, "dialogue" + width);
    await key(p, "engrave", 0);
    assert.equal((await read(p)).goods[0], n - 4);
    await key(p, "secret", 0);
    assert.equal((await read(p)).choices[0], 1);
    assert.equal((await read(p)).goods[0], n - 1);
    await view(p, "secret" + width);
    await click(p, "dialog .close");
    await click(p, "#auto");
    await click(p, "#pause");
    await skip(p, 1800);
    await click(p, "#pause");
    assert.ok((await read(p)).conquests.every(Boolean));
    await key(p, "atlas");
    await view(p, "mapAll" + width);
    for (const i of [4, 6, 7, 8, 9]) {
      await key(p, "pin", i);
      await key(p, "sail");
      await p.waitForTimeout(125);
      assert.equal(
        await p.innerText("#place"),
        ["幽冥鬼域", "", "冰封雪山", "赤炎火山", "东海龙宫", "九重天"][i - 4],
      );
      await view(p, "land" + i + "-" + width);
      if (i < 9) await key(p, "atlas");
    }
    assert.match(await p.innerText("#path"), /天枢帝/);
    await click(p, "#pause");
    await p.waitForFunction(
      () =>
        document.querySelector("#path .now")?.textContent.includes("天枢帝"),
      null,
      { timeout: 30000 },
    );
    await p.waitForTimeout(800);
    await view(p, "lord" + width);
    await p.close();
  }
  assert.deepEqual(errors, []);
  console.log("十地桌面与触屏通过");
} finally {
  await browser.close();
}
