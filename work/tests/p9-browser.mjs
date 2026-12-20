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
      const life = () => key(p, "life");
      const close = () => click(p, ".close");
      const play = async (n) => {
        await click(p, "#pause");
        await skip(p, n);
        await click(p, "#pause");
      };
      await life();
      await key(p, "lifeBegin", 0);
      await close();
      await play(16);
      await life();
      await key(p, "lifeTake", 0);
      assert.equal((await read(p)).fish[0], 2);
      await view(p, "fishing" + width);
      await close();
      const gather = async (i) => {
        await life();
        await key(p, "lifeBegin", i);
        await close();
        await play(16);
        await life();
        await key(p, "lifeTake", 0);
        await close();
      };
      for (const i of [1, 2, 3]) await gather(i);
      assert.equal((await read(p)).timber, 5);
      await life();
      await key(p, "lifeForge");
      await key(p, "lifeSmelt", 0);
      assert.equal((await read(p)).implementsRank[0], 1);
      await view(p, "smelt" + width);
      await close();
      const align = async (cycle, start) => {
        const t = (await read(p)).elapsedTicks;
        await play(((start - (t % cycle) + cycle) % cycle) / 10 + 1);
      };
      await align(3000, 1200);
      assert.match(await p.locator("#forecast").innerText(), /雷暴/);
      await view(p, "storm" + width);
      await life();
      await key(p, "lifeSky");
      await view(p, "sky" + width);
      await close();
      await key(p, "paths");
      if ((await read(p)).path !== 4) await key(p, "path", 4);
      await close();
      await life();
      await key(p, "lifeSky");
      assert.match(await p.locator("dialog").innerText(), /增伤 \+25%/);
      await close();
      await align(3600, 1800);
      await life();
      await key(p, "lifeMoon");
      await key(p, "lifeHunt");
      assert.ok((await read(p)).nightRun);
      await view(p, "night" + width);
      await play(90);
      assert.equal((await read(p)).moonWins, 1);
      await life();
      await key(p, "lifeMoon");
      assert.ok(await p.locator('[data-key="lifeHunt"]').isDisabled());
      await view(p, "moon" + width);
      await close();
      await align(1200, 0);
      await life();
      await key(p, "lifeMarket");
      await key(p, "lifeBuy");
      assert.ok((await read(p)).purchases[0]);
      assert.ok(await p.locator('[data-key="lifeBuy"]').first().isDisabled());
      await view(p, "trade" + width);
      await close();
      await p.close();
    }),
  );
  // 新档从青竹村起步，保持战斗运行并让山野页自行刷新。
  const fresh = await open(390, 844);
  await key(fresh, "life");
  for (const job of [0, 1, 1, 2, 3]) {
    await key(fresh, "lifeBegin", job);
    assert.ok(await fresh.locator('[data-key="lifeTake"]').isDisabled());
    await skip(fresh, 16);
    await key(fresh, "lifeTake", 0);
  }
  await key(fresh, "lifeForge");
  await key(fresh, "lifeSmelt", 0);
  const forged = await read(fresh);
  assert.equal(forged.implementsRank[0], 1);
  assert.equal(forged.fish[0], 1);
  assert.equal(forged.caught[0], 2);
  assert.equal(forged.timber, 3);
  await view(fresh, "starter9");
  await fresh.reload();
  await fresh.waitForSelector("canvas");
  assert.equal((await read(fresh)).implementsRank[0], 1);
  await fresh.close();
  assert.deepEqual(errors, []);
  console.log("P9 Chrome OK");
} finally {
  await browser.close();
}
