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
      await play(130);
      await key(p, "stash");
      const item = async () => click(p, '[data-key^="millItem"]');
      await item();
      await key(p, "millDark1");
      assert.ok((await read(p)).bag.some((g) => g.dark === 1));
      await view(p, "dark" + width);
      for (const k of [0, 0, 0, 4, 5, 6]) await key(p, "millSet" + k);
      assert.match(await p.locator("dialog").innerText(), /符文之语 · 焚天/);
      await view(p, "sockets" + width);
      for (let j = 0; j < 2; j++) await key(p, "millHeat");
      await key(p, "millStar");
      assert.ok((await read(p)).bag.some((g) => g.temper?.[1] === 1));
      await view(p, "heat" + width);
      await key(p, "millMix0");
      await key(p, "millAwake");
      assert.ok((await read(p)).bag.some((g) => g.soul?.[2] === 1));
      await view(p, "soul" + width);
      const id = (await read(p)).bag.find((g) => g.soul?.[2]).id;
      await key(p, "millShow");
      assert.equal((await read(p)).showRegalia, false);
      await key(p, "millShow");
      await close();
      await key(p, "stash");
      await key(p, "don", id);
      await close();
      await p.waitForTimeout(300);
      await view(p, "ornament" + width);
      const awaitSlot = (await read(p)).bag.find((g) => g.id === id).slot;
      const candidate = (await read(p)).bag.find(
        (g) => g.id !== id && g.slot === awaitSlot,
      );
      await key(p, "stash");
      await key(p, "compare" + candidate.id);
      await key(p, "compareTest" + candidate.id);
      assert.match(await p.locator("dialog").innerText(), /5 桩/);
      await view(p, "compare" + width);
      await close();
      await key(p, "stash");
      await key(p, "pick");
      for (const k of ["Path", "Grade", "Stat", "Value", "Apply", "View"])
        await key(p, "pick" + k);
      assert.ok((await read(p)).restrictDrops);
      await view(p, "pickup" + width);
      await key(p, "pickReset");
      await close();
      await key(p, "stash");
      await key(p, "farmPage");
      assert.match(await p.locator("dialog").innerText(), /击杀/);
      assert.ok((await read(p)).farmGold > 0);
      await view(p, "ledger" + width);
      await key(p, "farmConfirm");
      await key(p, "farmReset");
      assert.equal((await read(p)).farmTicks, 0);
      await close();
      await p.close();
    }),
  );
  assert.deepEqual(errors, []);
  console.log("P12 Chrome OK");
} finally {
  await browser.close();
}
