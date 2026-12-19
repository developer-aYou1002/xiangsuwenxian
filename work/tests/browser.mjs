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
  await p.screenshot({ path: output + "/" + name + ".png", fullPage: true });
}
async function read(p) {
  return p.evaluate(() => JSON.parse(localStorage.getItem("wenxian.local.1")));
}
async function click(p, q) {
  await p.locator(q).first().click();
}
async function grow(p) {
  await click(p, '[data-tab="0"]');
  for (let slot = 0; slot < 3; slot++) {
    const b = p.locator(".switch").nth(slot);
    if (!(await b.innerText()).includes("穿戴")) continue;
    await b.click();
    await p.locator("dialog .choice:enabled").last().click();
  }
  if (await p.isEnabled("#ascend")) await click(p, "#ascend");
  for (const tab of [0, 1]) {
    await click(p, '[data-tab="' + tab + '"]');
    for (let i = 0; i < 3; i++) {
      const b = p.locator(".upgrade").nth(i);
      if (await b.isEnabled()) await b.click();
    }
  }
}
async function play(p) {
  await view(p, "start");
  const canvas = p.locator("canvas");
  const first = await canvas.screenshot();
  await p.waitForTimeout(600);
  assert.notDeepEqual(await canvas.screenshot(), first);
  await click(p, "#sound");
  assert.equal((await read(p)).sound, true);
  await click(p, "#pause");
  const paused = await read(p);
  await skip(p, 40);
  assert.equal((await read(p)).kills, paused.kills);
  await click(p, "#pause");
  await click(p, "#auto");
  await skip(p, 50);
  const initial = await read(p);
  assert.ok(initial.deaths > 0 && initial.kills >= 3);
  assert.equal(initial.auto, false);
  await grow(p);
  await skip(p, 50);
  assert.equal((await read(p)).stage, 0);
  await click(p, "#auto");
  for (let i = 0; i < 45; i++) {
    if ((await read(p)).clears) break;
    await grow(p);
    await skip(p, 35);
  }
  const end = await read(p);
  console.log(
    "通关进度",
    end.stage,
    end.level,
    end.kills,
    end.deaths,
    end.clears,
  );
  assert.ok(end.clears > 0 && end.unlocked === 11);
  assert.ok(
    end.level > 0 &&
      end.forge.every((x) => x > 0) &&
      end.skill.every((x) => x > 0),
  );
  assert.ok(end.worn.every((x) => x > 0));
  await view(p, "clear");
  await click(p, '[data-do="close"]');
  await skip(p, 30);
  assert.ok((await read(p)).kills > end.kills);
  for (let pass = 0; pass < 6; pass++) {
    await grow(p);
    await skip(p, 90);
  }
  assert.equal((await read(p)).level, 8);
  assert.ok((await read(p)).clears > end.clears);
  await click(p, '[data-tab="2"]');
  await click(p, '[data-do="travel"][data-i="0"]');
  assert.equal((await read(p)).stage, 0);
  await click(p, '[data-tab="3"]');
  await view(p, "history");
}
async function extras(p) {
  const key = (k, i) =>
    click(
      p,
      '[data-key="' +
        k +
        '"]' +
        (i === undefined ? "" : '[data-i="' + i + '"]'),
    );
  const close = () => click(p, "dialog .close");
  await skip(p, 600);
  await key("paths");
  for (const path of [1, 2, 3, 4, 5, 6, 7, 8, 4]) {
    await key("path", path);
    assert.equal((await read(p)).path, path);
  }
  await close();
  await key("stash");
  const item = (await read(p)).bag.find((g) => g.grade > 0 && g.grade < 6);
  assert.ok(item);
  await key("don", item.id);
  await key("gem", item.id);
  await key("reroll", item.id);
  await key("recast", item.id);
  const saved = await read(p);
  assert.equal(saved.outfit[item.slot], item.id);
  assert.ok(saved.bag.find((g) => g.id === item.id).locked);
  assert.equal(saved.bag.find((g) => g.id === item.id).grade, item.grade + 1);
  await p.getByRole("button", { name: "已穿", exact: true }).click();
  assert.equal(await p.locator(".treasure").count(), 1);
  await view(p, "treasure");
  await close();
  await key("looks");
  for (const n of [1, 2, 3, 4, 5, 6, 7, 8, 3]) {
    await key("wear", n);
    assert.equal((await read(p)).skin, n);
  }
  await close();
  await key("team");
  for (const i of [0, 1]) {
    for (let k = 0; k < 3; k++) await key("invite", i);
    await key("gift", i);
    await key("swap", i);
  }
  assert.deepEqual((await read(p)).team, [1, 2]);
  await close();
  await key("arts");
  await key("root", 1);
  await key("meridian", 0);
  for (const i of [0, 5]) {
    for (let k = 0; k < 3; k++) await key("book", i);
    await key("mount", i);
  }
  await key("fuse", 0);
  assert.equal((await read(p)).fusion, 1);
  await close();
  await key("home");
  for (const k of ["cave", "pills", "pet"]) await key(k, 0);
  for (let i = 0; i < 3; i++) await key("craft", i);
  assert.deepEqual((await read(p)).craft, [1, 1, 1]);
  await close();
  await key("town");
  await key("claim", 0);
  await key("encounter", 0);
  await key("market", 1);
  await key("sect", 1);
  await key("challenge", 1);
  await skip(p, 60);
  assert.equal((await read(p)).ruins, 1);
  await key("town");
  await key("challenge", 2);
  await skip(p, 30);
  assert.equal((await read(p)).tower, 1);
  await key("team");
  for (const i of [2, 3]) {
    await key("invite", i);
    await key("swap", i);
  }
  assert.deepEqual((await read(p)).team, [1, 2, 3, 4]);
  await key("row", 0);
  assert.equal((await read(p)).front[0], 0);
  await close();
  await skip(p, 180);
  await key("team");
  await key("promote", 0);
  assert.equal((await read(p)).allyRealm[0], 1);
  await key("outfit", 1);
  assert.ok(await p.locator('[data-key="owner"][data-i="1"]').isDisabled());
  await key("don", item.id);
  assert.equal((await read(p)).outfit[item.slot], 0);
  assert.equal((await read(p)).racks[item.slot], item.id);
  await key("owner", 2);
  await key("recommend", 0);
  assert.ok((await read(p)).racks.slice(10, 20).some(Boolean));
  await close();
  await click(p, "#pause");
  await key("team");
  await view(p, "lineup");
  await close();
  await p.setViewportSize({ width: 320, height: 820 });
  await view(p, "squad320");
  await key("team");
  await view(p, "lineup320");
  assert.ok(
    await p.locator("dialog").evaluate((d) => d.scrollWidth <= d.clientWidth),
  );
  await close();
  await p.setViewportSize({ width: 1280, height: 900 });
  await click(p, "#pause");
  await click(p, "#settings");
  await click(p, '[data-do="music"]');
  assert.ok((await read(p)).music);
  await close();
  await click(p, "#compact");
  assert.ok(await p.locator(".columns").isHidden());
  await click(p, "#compact");
  await click(p, '[data-tab="0"]');
  await click(p, "#auto");
  await p.waitForTimeout(3000);
  await p.waitForFunction(
    () => document.querySelector("#path .now")?.textContent.includes("赤羽鹤"),
    null,
    { timeout: 18000 },
  );
  await p.waitForTimeout(740);
  await view(p, "party");
}
async function files(p) {
  await click(p, "#pause");
  const before = await read(p);
  await p.reload();
  await p.waitForSelector("canvas");
  assert.equal((await read(p)).kills, before.kills);
  await click(p, "#settings");
  await click(p, '[data-do="numbers"]');
  assert.equal((await read(p)).numbers, false);
  const download = p.waitForEvent("download");
  await click(p, '[data-do="export"]');
  const path = output + "/backup.json";
  await (await download).saveAs(path);
  p.once("dialog", (d) => d.accept());
  await click(p, '[data-do="reset"]');
  assert.equal((await read(p)).kills, 0);
  await click(p, "#settings");
  const invalid = p.waitForEvent("dialog");
  const sent = p.setInputFiles("#restore", {
    name: "broken.json",
    mimeType: "application/json",
    buffer: Buffer.from("{}"),
  });
  await (await invalid).accept();
  await sent;
  assert.equal((await read(p)).kills, 0);
  p.once("dialog", (d) => d.accept());
  await p.setInputFiles("#restore", path);
  assert.equal((await read(p)).kills, before.kills);
}
async function mobile(width) {
  const p = await open(width, 844);
  await p.locator("#auto").tap();
  await skip(p, 62);
  await view(p, "phone-" + width);
  await p.locator(".switch").first().tap();
  await p.locator("dialog .choice:enabled").last().tap();
  assert.ok((await read(p)).worn[0] > 0);
  await p.locator('[data-tab="1"]').tap();
  await p.locator(".upgrade").first().tap();
  assert.ok((await read(p)).skill[0] > 0);
  await p.locator("#settings").tap();
  await view(p, "settings-" + width);
  await p.locator("dialog .close").tap();
  for (const k of ["town", "looks", "arts", "home", "team", "paths", "stash"]) {
    await p.locator('[data-key="' + k + '"]').tap();
    await view(p, k + width);
    assert.ok(
      await p.locator("dialog").evaluate((d) => d.scrollWidth <= d.clientWidth),
    );
    await p.locator("dialog .close").tap();
  }
  await p.close();
}
try {
  const page = await open(1280, 900, process.env.GAME_URL || local);
  await play(page);
  await extras(page);
  await files(page);
  await page.close();
  for (const width of [320, 390, 768]) await mobile(width);
  assert.deepEqual(errors, []);
  console.log("桌面通关、存档往返、触屏操作及控制台检查通过");
} finally {
  console.log("控制台与请求异常", errors);
  await browser.close();
}
