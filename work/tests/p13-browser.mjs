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
      await key(p, "team");
      await key(p, "heartList");
      await key(p, "heart0");
      assert.match(await p.locator("dialog").innerText(), /火灵根/);
      await view(p, "profile13-" + width);
      for (let j = 0; j < 4; j++) await key(p, "heart0-give0");
      assert.equal((await read(p)).warmth[0], 12);
      await view(p, "gift13-" + width);
      await key(p, "heart0-accept");
      await close();
      await play(40);
      await key(p, "team");
      await key(p, "heart0");
      await view(p, "letter13-" + width);
      await key(p, "heart0-pursue");
      assert.equal((await read(p)).questStep[0], 2);
      for (let j = 0; j < 3; j++) await key(p, "heart0-forge");
      assert.equal((await read(p)).personalArms[0], 3);
      await view(p, "arms13-" + width);
      const pledge = async (n) => {
        await key(p, "heart0-ask" + n);
        await key(p, "heart0-seal" + n);
        assert.equal((await read(p)).vows[0], n);
      };
      await key(p, "heart0-ask1");
      await key(p, "heart0-cancel");
      assert.equal((await read(p)).vows[0], 0);
      await pledge(2);
      await pledge(0);
      await pledge(1);
      await view(p, "oath13-" + width);
      await key(p, "heart0-robe");
      assert.equal((await read(p)).showMantles, false);
      await key(p, "heart0-robe");
      await close();
      await play(180);
      await key(p, "team");
      for (const n of [0, 1, 2, 3])
        for (let j = 0; j < 5; j++) await key(p, "promote", n);
      await close();
      await p.waitForTimeout(300);
      await view(p, "mantle13-" + width);
      await p.reload();
      await p.waitForSelector("canvas");
      const saved = await read(p);
      assert.equal(saved.vows[0], 1);
      assert.equal(saved.allyRealm[0], 6);
      assert.equal(saved.personalArms[0], 3);
      await p.close();
    }),
  );
  assert.deepEqual(errors, []);
  console.log("P13 Chrome OK");
} finally {
  await browser.close();
}
