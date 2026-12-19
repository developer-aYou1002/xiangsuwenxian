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
    await click(p, '[data-key="road"]');
    assert.match(await p.innerText("dialog"), /炼气九层/);
    await view(p, "road" + width);
    await click(p, "dialog .close");
    await click(p, "#auto");
    await skip(p, 85);
    await click(p, "#ascend");
    assert.match(await p.innerText("#realm"), /后天|先天/);
    await p.waitForTimeout(345);
    await view(p, "rise" + width);
    await click(p, "#settings");
    p.once("dialog", (d) => d.accept());
    await p.setInputFiles("#restore", "work/tests/party-save.json");
    await p.waitForFunction(
      () => document.querySelector("#realm").textContent === "飞升",
    );
    await click(p, '[data-key="road"]');
    await click(p, '[data-key="domain"][data-i="1"]');
    assert.equal((await read(p)).fieldArt, 1);
    await click(p, '[data-key="rite"][data-i="1"]');
    assert.equal((await read(p)).sigil, 1);
    await view(p, "altar" + width);
    await click(p, '[data-do="ascend"]');
    assert.equal((await read(p)).trial, 1);
    await view(p, "heart" + width);
    await click(p, "#pause");
    await skip(p, 4);
    await p.waitForFunction(
      () => document.querySelector("#omens").textContent.includes("天雷"),
      null,
      { timeout: 12000 },
    );
    await click(p, "#counter");
    await view(p, "bolt" + width);
    await skip(p, 15);
    await click(p, "#pause");
    assert.equal((await read(p)).trial, 0);
    assert.ok((await read(p)).victories > 0);
    await view(p, "wings" + width);
    await p.close();
  }
  assert.deepEqual(errors, []);
  console.log("境界谱桌面与触屏通过");
} finally {
  await browser.close();
}
