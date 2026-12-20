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
      const paths = () => key(p, "paths");
      const close = () => click(p, ".close");
      const play = async (n) => {
        await click(p, "#pause");
        await skip(p, n);
        await click(p, "#pause");
      };
      await paths();
      if ((await read(p)).path !== 1) await key(p, "path", 1);
      await key(p, "study");
      assert.match(await p.locator("dialog").innerText(), /万剑/);
      await key(p, "studyAdd", 0);
      assert.equal((await read(p)).nodes[0], 1);
      await key(p, "studyWash");
      assert.equal((await read(p)).nodes[0], 0);
      await key(p, "studyAdd", 1);
      await view(p, "talents" + width);
      await key(p, "studyMix");
      await key(p, "studyMix", 2);
      await view(p, "mix" + width);
      await close();
      await play(12);
      assert.ok((await read(p)).bursts > 0);
      await paths();
      await key(p, "study");
      await key(p, "studyRules");
      await key(p, "studyToggle", 0);
      await key(p, "studyUp", 1);
      assert.equal((await read(p)).conditions[0], 2);
      await view(p, "orders" + width);
      await key(p, "studyTeam");
      await key(p, "studyRecord", 0);
      await close();
      await paths();
      await key(p, "path", 4);
      await key(p, "study");
      await key(p, "studyTeam");
      await key(p, "studyApply", 0);
      assert.equal((await read(p)).path, 1);
      await view(p, "decks" + width);
      await key(p, "studyLab");
      await key(p, "studyRun", 1);
      await key(p, "studyRun", 5);
      assert.ok((await read(p)).priorDrill[0]);
      await view(p, "drill" + width);
      await key(p, "studyLog");
      assert.match(await p.locator("dialog").innerText(), /主角余血/);
      await view(p, "review" + width);
      await close();
      await paths();
      await key(p, "study");
      assert.match(await p.locator("dialog").innerText(), /高难破阵/);
      await close();
      await paths();
      await key(p, "path", 3);
      await key(p, "study");
      for (let i = 0; i < 3; i++) await key(p, "studyAdd", 2);
      await close();
      await play(120);
      await p.reload();
      await p.waitForSelector("canvas");
      assert.equal((await read(p)).nodes[8], 3);
      assert.ok((await read(p)).recentDrill[0]);
      await p.close();
    }),
  );
  const fresh = await open(390, 844);
  await skip(fresh, 240);
  await click(fresh, "#pause");
  assert.ok((await read(fresh)).deaths);
  await key(fresh, "paths");
  await key(fresh, "study");
  await key(fresh, "studyLog");
  assert.match(await fresh.locator("dialog").innerText(), /致命一击/);
  await view(fresh, "loss11");
  await fresh.close();
  assert.deepEqual(errors, []);
  console.log("P11 Chrome OK");
} finally {
  await browser.close();
}
