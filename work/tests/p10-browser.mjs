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
  await Promise.all(
    [1120, 320].map(async (width) => {
      const p = await open(width, 900);
      await view(p, "newHero" + width);
      await veteran(p);
      await click(p, "#pause");
      await p.waitForTimeout(1450);
      await view(p, "party10" + width);
      await p.waitForFunction(
        () => JSON.parse(localStorage.getItem("wenxian.local.1")).wave === 3,
        null,
        { timeout: 14000 },
      );
      await view(p, "boss10" + width);
      await click(p, "#settings");
      const shake = p.locator('[data-do="shake"]');
      const before = await shake.innerText();
      await shake.click();
      assert.notEqual(before, await shake.innerText());
      await click(p, ".close");
      assert.equal(await p.locator(".extra button").count(), 8);
      await click(p, "#compact");
      assert.ok(await p.locator(".columns").isHidden());
      await click(p, "#compact");
      assert.ok(await p.locator(".columns").isVisible());
      await click(p, "#fullscreen");
      await p.waitForSelector("body.theater");
      assert.ok(await p.locator(".columns").isHidden());
      if (width === 320) {
        await p.waitForSelector("#battleReadout progress");
        await view(p, "portrait10");
        await p.setViewportSize({ width: 844, height: 390 });
        await view(p, "wide10");
        assert.ok(await p.locator("#combat").isVisible());
        await p.setViewportSize({ width, height: 900 });
      }
      await view(p, "full10" + width);
      await click(p, "#fullscreen");
      await p.waitForSelector("body:not(.theater)");
      assert.ok(await p.locator(".columns").isVisible());
      await p.close();
    }),
  );
  assert.deepEqual(errors, []);
  console.log("P10 Chrome OK");
} finally {
  await browser.close();
}
