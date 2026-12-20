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
  for (const width of [1120, 320]) {
    const p = await open(width, 880, process.env.GAME_URL || local);
    await key(p, "war");
    await key(p, "soloChallenge", 0);
    assert.ok((await read(p)).soloChallenge);
    await click(p, "dialog .close");
    if (process.argv[3]) {
      const old = await open(
        width,
        880,
        pathToFileURL(resolve(process.argv[3])).href,
      );
      await veteran(old);
      await key(old, "atlas");
      await key(old, "cross");
      await key(old, "crossGo", 0);
      await click(old, "#pause");
      await skip(old, 15);
      await click(old, "#pause");
      const data = await read(old);
      assert.ok(data.passages[0] && data.essence > 0);
      assert.ok(!("spacing" in data) && "passages" in data);
      await click(old, "#settings");
      const download = old.waitForEvent("download");
      await click(old, '[data-do="export"]');
      const file = output + "/migration21-" + width + ".json";
      await (await download).saveAs(file);
      await old.close();
      await click(p, "#settings");
      p.once("dialog", (d) => d.accept());
      await p.setInputFiles("#restore", file);
      await p.waitForFunction(
        () => document.querySelector("#realm").textContent === "飞升",
      );
      const loaded = await read(p);
      assert.equal(loaded.soloChallenge, false);
      for (const k of [
        "passages",
        "essence",
        "team",
        "bag",
        "bossKills",
        "gold",
        "level",
        "stage",
        "front",
      ])
        assert.deepEqual(loaded[k], data[k], k);
    } else await veteran(p);
    const close = () => click(p, "dialog .close");
    await key(p, "war");
    await key(p, "difficulty", 3);
    await key(p, "spacing", 2);
    await key(p, "deploy", 0);
    await p.locator("summary").filter({ hasText: "自动战术" }).click();
    for (let i = 0; i < 5; i++) await key(p, "direct", i);
    await key(p, "safety", 7);
    await key(p, "aim", 1);
    await key(p, "cut", 0);
    const before = await read(p);
    const tank = before.team.find((id) => id && before.front[id]);
    await key(p, "taunt", tank);
    assert.ok((await read(p)).tauntTicks);
    assert.equal(
      await p.locator("[data-key=direct][aria-pressed=true]").count(),
      5,
    );
    assert.equal(
      await p.locator("[data-key=safety][aria-pressed=true]").innerText(),
      "✓ 70%",
    );
    await p.locator("dialog").evaluate((d) => (d.scrollTop = 0));
    await view(p, "orders21-" + width);
    await close();
    await p.reload();
    await p.waitForSelector("canvas");
    const kept = await read(p);
    assert.equal(kept.spacing, 2);
    assert.equal(kept.markSide, 1);
    assert.equal(kept.safety, 7);
    assert.ok(kept.directives.every(Boolean) && kept.hardCut);
    await click(p, "#pause");
    await skip(p, 6);
    await click(p, "#pause");
    await view(p, "fight21-" + width);
    const active = await read(p);
    assert.ok(active.elapsedTicks > kept.elapsedTicks);
    await key(p, "war");
    await key(p, "coverUnit", 0);
    assert.ok((await read(p)).coverTicks);
    await close();
    await click(p, "#pause");
    for (let i = 0; i < 40; i++) {
      await skip(p, 1);
      if ((await read(p)).wave === 2) break;
    }
    await click(p, "#pause");
    assert.equal((await read(p)).wave, 2);
    await view(p, "hazard21-" + width);
    await p.close();
  }
  assert.deepEqual(errors, []);
  console.log("P21 Chrome OK");
} finally {
  await browser.close();
}
