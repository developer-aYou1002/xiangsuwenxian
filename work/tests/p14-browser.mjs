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
      const p = await open(width, 880);
      await veteran(p);
      const close = () => click(p, ".close");
      const play = async (n) => {
        await click(p, "#pause");
        await skip(p, n);
        await click(p, "#pause");
      };
      const map = async () => {
        await key(p, "atlas");
        await key(p, "lifeRoam" + (await read(p)).landing);
      };
      const act = async (k) => key(p, "lifeRoam0-" + k);
      await map();
      assert.equal(await p.locator(".roaming button").count(), 10);
      await view(p, "map14-" + width);
      const round = async (n) => {
        await close();
        const dt = (900 * n - (await read(p)).elapsedTicks) / 10;
        assert.ok(dt > 0);
        await play(dt + 1);
        await map();
      };
      await act("hunt");
      await close();
      await play(35);
      assert.equal((await read(p)).kings, 1);
      await map();
      await round(1);
      await act("breathe");
      assert.ok((await read(p)).auraUntil > 900);
      await round(2);
      await act("take0");
      assert.equal((await read(p)).keepsakes[0], 1);
      await round(3);
      await view(p, "ruins14-" + width);
      for (const n of [0, 1, 2]) await act("seal" + n);
      assert.equal((await read(p)).excavations, 1);
      await round(4);
      await act("repel");
      await close();
      await play(35);
      assert.equal((await read(p)).repelled, 1);
      await map();
      await round(5);
      for (const n of [600, 900, 1200]) await act("bid" + n);
      assert.equal((await read(p)).escrow, 1200);
      await view(p, "auction14-" + width);
      await round(6);
      assert.equal((await read(p)).lastPrice, 1200);
      const timber = (await read(p)).timber;
      await act("pick1");
      await round(7);
      assert.equal((await read(p)).timber, timber + 12);
      await act("core");
      assert.equal((await read(p)).cores, 1);
      await round(8);
      await act("aid");
      assert.equal((await read(p)).rescues, 1);
      await round(9);
      await act("help0");
      assert.equal((await read(p)).standing[0], 4);
      await act("trade0");
      assert.equal((await read(p)).marketStamp, 10);
      await view(p, "folk14-" + width);
      await key(p, "lifeRoam1");
      await key(p, "lifeRoam1-fly");
      await close();
      await play(1);
      await map();
      await view(p, "flight14-" + width);
      await close();
      await play(4);
      assert.equal((await read(p)).landing, 1);
      await p.reload();
      await p.waitForSelector("canvas");
      await map();
      assert.equal((await read(p)).standing[0], 4);
      await close();
      await p.close();
    }),
  );
  assert.deepEqual(errors, []);
  console.log("P14 Chrome OK");
} finally {
  await browser.close();
}
