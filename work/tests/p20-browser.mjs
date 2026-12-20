import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import { mkdir } from "node:fs/promises";
const output = "work/results";
await mkdir(output, { recursive: true });
const local = pathToFileURL(resolve(process.argv[2] ?? "dist/index.html")).href;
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
  const target = p.locator(q).first();
  if (p.viewportSize().width <= 320) await target.tap();
  else await target.click();
}
const act = (p, k, i) =>
  click(
    p,
    'dialog [data-do="' + k + '"]' + (i == null ? "" : '[data-i="' + i + '"]'),
  );
const close = (p) => click(p, "dialog .close");
const accept = (p) => p.once("dialog", (d) => d.accept());
const slots = async (p) => {
  await click(p, "#settings");
  await act(p, "slots");
};
const loadFile = async (p, file) => {
  await click(p, "#settings");
  accept(p);
  await p.setInputFiles("#restore", file);
  await p.waitForFunction(
    () => document.querySelector("#realm").textContent === "飞升",
  );
};
try {
  let source = "work/tests/party-save.json";
  if (process.argv[3]) {
    const old = await open(
      1120,
      850,
      pathToFileURL(resolve(process.argv[3])).href,
    );
    await loadFile(old, source);
    await click(old, "[data-key=war]");
    await click(old, "[data-key=spacing][data-i='2']");
    await close(old);
    await click(old, "#settings");
    const download = old.waitForEvent("download");
    await act(old, "export");
    source = output + "/old20.json";
    await (await download).saveAs(source);
    await old.close();
  }
  let portable = "";
  for (const width of [1120, 320]) {
    const p = await open(width, 880, process.env.GAME_URL || local);
    await skip(p, 90);
    await p.keyboard.press("p");
    assert.ok((await read(p)).paused);
    await p.keyboard.press("g");
    await view(p, "guide20-" + width);
    await act(p, "lessons");
    assert.ok((await read(p)).skipLessons);
    await act(p, "gather", 0);
    assert.equal((await read(p)).auto, false);
    await p.keyboard.press("n");
    await act(p, "away");
    assert.ok((await read(p)).awaySeconds >= 90);
    await view(p, "away20-" + width);
    await close(p);
    await click(p, "#directory");
    await act(p, "batch");
    const gold = (await read(p)).gold;
    p.once("dialog", (d) => d.dismiss());
    await act(p, "batchApply", 1);
    assert.equal((await read(p)).gold, gold);
    accept(p);
    await act(p, "batchApply", 1);
    assert.ok((await read(p)).gold < gold);
    await close(p);
    if (!portable) await loadFile(p, source);
    else {
      await click(p, "#settings");
      await act(p, "transfer");
      await p.fill("#transferText", "bad");
      await act(p, "fromText");
      assert.match(await p.innerText("#transferStatus"), /未改变/);
      await p.fill("#transferText", portable);
      accept(p);
      await act(p, "fromText");
    }
    const veteran = await read(p);
    assert.equal(veteran.level, 8);
    if (process.argv[3]) assert.equal(veteran.spacing, 2);
    await click(p, "#directory");
    if (portable) {
      assert.deepEqual(veteran.pins, JSON.parse(portable).state.pins);
      assert.equal(await p.locator("#favorites button").count(), 3);
      await act(p, "pin", 5);
      assert.equal(await p.locator("#favorites button").count(), 2);
      await act(p, "pin", 5);
    } else {
      for (const i of [5, 10, 15]) await act(p, "pin", i);
    }
    await p.locator("dialog").evaluate((d) => (d.scrollTop = 0));
    await view(p, "hub20-" + width);
    await close(p);
    assert.equal(await p.locator("#favorites button").count(), 3);
    await click(p, "#favorites [data-key=team]");
    await close(p);
    await click(p, "#settings");
    await act(p, "detail", 2);
    if (!veteran.music) await act(p, "music");
    await act(p, "bgmVolume", 1);
    assert.equal((await read(p)).detailLevel, 2);
    await act(p, "transfer");
    await act(p, "copySave");
    portable = await p.inputValue("#transferText");
    assert.equal(JSON.parse(portable).state.bgmVolume, 1);
    await close(p);
    await slots(p);
    await view(p, "slots20-" + width);
    await act(p, "switchSlot", 1);
    assert.equal(
      await p.evaluate(() => localStorage.getItem("wenxian.local.1.active")),
      "1",
    );
    await p.reload();
    await p.waitForSelector("canvas");
    assert.notEqual(await p.innerText("#realm"), "飞升");
    await slots(p);
    await act(p, "switchSlot", 0);
    assert.equal(await p.innerText("#realm"), "飞升");
    await click(p, "#settings");
    accept(p);
    await act(p, "reset");
    await slots(p);
    accept(p);
    await act(p, "recover", 0);
    assert.equal((await read(p)).level, 8);
    await view(p, "main20-" + width);
    if (width === 320) {
      await p.setViewportSize({ width: 740, height: 360 });
      await view(p, "wide20");
      assert.match(await p.innerText("#quickStatus"), /气血/);
    } else {
      await click(p, "#directory");
      const names = await p
        .locator(".destinations [data-key]")
        .evaluateAll((els) => els.map((el) => el.dataset.key));
      await close(p);
      for (const name of names) {
        await click(p, "#directory");
        await click(p, '.destinations [data-key="' + name + '"]');
        assert.ok(await p.locator("dialog").isVisible(), name);
        assert.doesNotMatch(await p.innerText("dialog"), /问仙导航/, name);
        await close(p);
      }
      assert.equal((await read(p)).gold, veteran.gold);
      await slots(p);
      await act(p, "switchSlot", 2);
      await skip(p, 24);
      await slots(p);
      const third = (suffix = "") =>
        p.evaluate(
          (suffix) =>
            JSON.parse(localStorage.getItem("wenxian.local.1.slot2" + suffix)),
          suffix,
        );
      const shown = await third(".prev");
      await skip(p, 32);
      await skip(p, 32);
      assert.ok((await third(".prev")).kills > shown.kills);
      accept(p);
      await act(p, "recover", 1);
      assert.equal((await third()).kills, shown.kills);
    }
    await p.close();
  }
  assert.deepEqual(errors, []);
  console.log("P20 Chrome OK");
} finally {
  await browser.close();
}
