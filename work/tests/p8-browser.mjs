import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import { mkdir, readFile } from "node:fs/promises";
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
      const book = () => key(p, "chronicle");
      const close = () => click(p, ".close");
      const play = async (n) => {
        await click(p, "#pause");
        await skip(p, n);
        await click(p, "#pause");
      };
      await book();
      await key(p, "bookChain");
      await key(p, "bookClimb");
      await play(18);
      assert.ok((await read(p)).peak > 0);
      await book();
      await view(p, "spire" + width);
      if ((await read(p)).climbing) await key(p, "bookLeave");
      else await close();
      await book();
      await key(p, "bookP8Ranks");
      assert.match(await p.locator("dialog").innerText(), /普通.*层/);
      await view(p, "ranks" + width);
      await close();
      await book();
      await key(p, "bookP8Goals");
      await key(p, "bookP8Award", 0);
      assert.ok((await read(p)).medals[0]);
      await view(p, "goals" + width);
      await close();
      await book();
      await key(p, "bookP8Honors");
      await key(p, "bookP8Wear", 0);
      await close();
      assert.match(await p.locator("#skin").innerText(), /百战不殆/);
      await play(125);
      await book();
      await key(p, "bookP8Daily");
      await key(p, "bookP8Pay", 0);
      assert.equal((await read(p)).paid[0], 1);
      await view(p, "daily" + width);
      await close();
      await book();
      await key(p, "bookP8Raid");
      await key(p, "bookP8RaidGo");
      await play(8);
      assert.ok((await read(p)).raidTicks);
      await view(p, "raid" + width);
      await play(25);
      assert.ok((await read(p)).raidLast > 0);
      await book();
      await key(p, "bookP8Raid");
      await view(p, "raidPay" + width);
      await close();
      await book();
      await key(p, "bookP8Rebirth");
      await view(p, "cycle" + width);
      const cycle = () => click(p, '[data-do="cycle"][data-i="0"]');
      p.once("dialog", (d) => d.dismiss());
      await cycle();
      assert.equal((await read(p)).level, 8);
      // 单独模拟专用备份空间不足，正常自动存档仍应可用。
      await p.evaluate(() => {
        const write = Storage.prototype.setItem;
        Storage.prototype.setItem = function (k, v) {
          if (k === "wenxian.beforeCycle.1") {
            Storage.prototype.setItem = write;
            throw new DOMException("Full", "QuotaExceededError");
          }
          return write.call(this, k, v);
        };
      });
      const messages = [];
      const onDialog = async (d) => {
        messages.push(d.message());
        await d.accept();
      };
      p.on("dialog", onDialog);
      await cycle();
      p.off("dialog", onDialog);
      assert.match(messages[1], /已取消轮回/);
      assert.equal((await read(p)).level, 8);
      p.once("dialog", (d) => d.accept());
      await cycle();
      await p.waitForFunction(
        () => JSON.parse(localStorage.getItem("wenxian.local.1")).laps === 1,
      );
      assert.equal(
        await p.evaluate(
          () => JSON.parse(localStorage.getItem("wenxian.beforeCycle.1")).level,
        ),
        8,
      );
      await p.reload();
      await p.waitForSelector("canvas");
      assert.equal((await read(p)).level, 0);
      assert.deepEqual((await read(p)).talents, [1, 0, 0]);
      await book();
      await key(p, "bookP8Rebirth");
      const downloading = p.waitForEvent("download");
      await click(p, '[data-do="oldCycle"]');
      const buffer = await readFile(await (await downloading).path());
      p.once("dialog", (d) => d.accept());
      await p.setInputFiles("#restore", {
        name: "before.json",
        mimeType: "application/json",
        buffer,
      });
      await p.waitForFunction(
        () => document.querySelector("#realm").textContent === "飞升",
      );
      assert.equal((await read(p)).laps, 0);
      assert.equal((await read(p)).honor, 1);
      await p.close();
    }),
  );
  assert.deepEqual(errors, []);
  console.log("P8 Chrome OK");
} finally {
  await browser.close();
}
