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
      const visit = async () => {
        await key(p, "atlas");
        await key(p, "cross");
      };
      const cmd = (k, i = 0) => key(p, "cross" + k, i);
      const win = async (j) => {
        await cmd("Go", j);
        await play(30);
        assert.ok((await read(p)).passages[j], "关卡" + j);
        await visit();
      };
      await visit();
      for (let j = 0; j < 3; j++) await win(j);
      await view(p, "spirit15-" + width);
      await win(3);
      assert.match(await p.locator("dialog").innerText(), /混沌天尊/);
      const page = async (k) => key(p, "cross" + k);
      await page("Law");
      await cmd("LawLearn");
      await cmd("LawLearn", 1);
      await cmd("LawUse", 1);
      assert.equal((await read(p)).lawFocus, 2);
      await view(p, "law15-" + width);
      await page("");
      await page("Office");
      await cmd("OfficeUp");
      assert.equal((await read(p)).office, 1);
      await page("");
      await page("Home");
      await cmd("HomeBuild");
      await close();
      await play(62);
      await visit();
      await page("Home");
      assert.equal((await read(p)).stockpile[0], 1);
      await view(p, "home15-" + width);
      await cmd("HomeClaim");
      await page("");
      await page("Union");
      await cmd("UnionJoin");
      await page("");
      await win(0);
      await page("Union");
      await cmd("UnionClaim");
      await view(p, "union15-" + width);
      await cmd("UnionTrade");
      assert.equal((await read(p)).contracts[0], 1);
      await page("");
      await page("Court");
      await cmd("CourtFight");
      await p.waitForTimeout(250);
      await view(p, "palace15-" + width);
      await play(30);
      assert.equal((await read(p)).heartstones, 3);
      await visit();
      await page("Divine");
      await cmd("DivineForge");
      await cmd("DivineForge");
      await view(p, "arm15-" + width);
      await cmd("DivineWear");
      await cmd("DivineWear");
      await close();
      await p.reload();
      await p.waitForSelector("canvas");
      assert.equal((await read(p)).godArm, 1);
      assert.equal((await read(p)).divinity[0], 2);
      await p.close();
    }),
  );
  assert.deepEqual(errors, []);
  console.log("P15 Chrome OK");
} finally {
  await browser.close();
}
