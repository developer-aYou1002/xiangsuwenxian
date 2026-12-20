import { chromium } from "playwright-core";
import { pathToFileURL } from "node:url";
import { mkdir } from "node:fs/promises";
import assert from "node:assert/strict";
const output = "work/results";
await mkdir(output, { recursive: true });
const browser = await chromium.launch(
  process.env.BROWSER_BIN
    ? { executablePath: process.env.BROWSER_BIN }
    : { channel: "chrome" },
);
const errors = [];
const click = async (p, q) => {
  const target = p.locator(q).first();
  if (p.viewportSize().width < 600) await target.tap();
  else await target.click();
};
const act = (p, k, i = 0) =>
  click(p, `dialog [data-key="${k}"][data-i="${i}"]`);
const enter = async (p) => {
  await click(p, "#directory");
  await click(p, ".destinations [data-key=beasts]");
};
const read = (p) =>
  p.evaluate(() => JSON.parse(localStorage.getItem("wenxian.local.1")));
async function open(width, url, file) {
  const p = await browser.newPage({
    viewport: { width, height: 860 },
    hasTouch: width < 600,
    isMobile: width < 600,
  });
  p.setDefaultTimeout(5500);
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => {
    if (["warning", "error"].includes(m.type()))
      errors.push(m.text().slice(0, 140));
  });
  p.on("requestfailed", (r) => errors.push(r.url().slice(0, 90)));
  await p.addInitScript(() => {
    const now = Date.now.bind(Date);
    window.jump = 0;
    Date.now = () => now() + window.jump;
  });
  await p.goto(url);
  await p.waitForSelector("canvas");
  await click(p, "#settings");
  p.once("dialog", (d) => d.accept());
  await p.setInputFiles("#restore", file);
  await p.waitForFunction(
    () => document.querySelector("#realm").textContent === "飞升",
  );
  await enter(p);
  return p;
}
async function shot(p, name) {
  const dialog = p.locator("dialog");
  assert.ok(
    await dialog.evaluate(
      (d) =>
        d.scrollWidth <= d.clientWidth &&
        document.documentElement.scrollWidth <= innerWidth,
    ),
    name,
  );
  await dialog.screenshot({
    path: output + "/" + name + p.viewportSize().width + ".png",
  });
}
const close = (p) => click(p, "dialog .close");
const stable = (p) => click(p, "dialog [data-key=stable]");
async function skip(p, seconds) {
  await click(p, "#pause");
  await p.evaluate((v) => (window.jump += 1000 * v), seconds);
  await p.waitForTimeout(500);
  await click(p, "#pause");
  assert.ok((await read(p)).paused);
}
async function raise(p) {
  await act(p, "trap", 5);
  await close(p);
  await skip(p, 900);
  await enter(p);
  for (const n of [5, 7]) await act(p, "hatch", n);
  await act(p, "follow", 7);
  await act(p, "evolve", 7);
  assert.equal((await read(p)).spirit, 8);
}
async function battle(p, name) {
  await close(p);
  await p.waitForTimeout(400);
  await p
    .locator("canvas")
    .first()
    .screenshot({
      path: output + "/" + name + p.viewportSize().width + ".png",
    });
}
try {
  let file = "work/tests/party-save.json";
  const url =
    process.env.GAME_URL ||
    pathToFileURL(process.argv[2] || "dist/index.html").href;
  if (process.argv[3]) {
    const prev = await open(1120, pathToFileURL(process.argv[3]).href, file);
    await raise(prev);
    await close(prev);
    await click(prev, "#settings");
    const save = prev.waitForEvent("download");
    await click(prev, "[data-do=export]");
    file = output + "/previous17.json";
    await (await save).saveAs(file);
    await prev.close();
  }
  for (const width of [1120, 320]) {
    const p = await open(width, url, file);
    if (!process.argv[3]) await raise(p);
    assert.equal((await read(p)).evolution[7], 1);
    await stable(p);
    await act(p, "stableRide", 1);
    await act(p, "stablePair", 5);
    await shot(p, "breed17");
    await battle(p, "ride17");
    await skip(p, 61);
    await p.reload();
    await p.waitForSelector("canvas");
    await enter(p);
    await stable(p);
    await act(p, "stableBirth");
    await act(p, "stablePass");
    assert.equal((await read(p)).echoBlood[7], 6);
    for (let j = 1; j < 5 && !(await read(p)).mutation[7]; j++) {
      await act(p, "stablePair", 5);
      await close(p);
      await skip(p, 61);
      await enter(p);
      await stable(p);
      await act(p, "stableBirth");
    }
    const v = await read(p);
    assert.ok(v.mutation[7]);
    await act(p, "stableTune", v.variantKind[7] === 2 ? 1 : 2);
    await click(p, "dialog [data-section=beasts]");
    if ((await read(p)).blood[7] < 3) await act(p, "hatch", 7);
    await act(p, "evolve", 7);
    await stable(p);
    await act(p, "stableAuto");
    await act(p, "stableRide", 2);
    await p.locator("dialog").evaluate((d) => (d.scrollTop = 0));
    await shot(p, "stable17");
    await battle(p, "fly17");
    await click(p, "#unite");
    assert.equal((await read(p)).uniteTicks, 80);
    await p.waitForTimeout(400);
    await p
      .locator("canvas")
      .first()
      .screenshot({ path: output + "/merge17" + width + ".png" });
    await p.reload();
    await p.waitForSelector("canvas");
    assert.equal((await read(p)).uniteCD, 300);
    await skip(p, 180);
    assert.ok((await read(p)).unionsCast > 1);
    await p.close();
  }
  assert.deepEqual(errors, []);
  console.log("P17 Chrome OK");
} finally {
  await browser.close();
}
