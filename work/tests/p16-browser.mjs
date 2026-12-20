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
const hall = (p, k, i = 0) =>
  click(p, `dialog [data-act="${k}"][data-i="${i}"]`);
const enter = async (p) => {
  await click(p, "#directory");
  await click(p, ".destinations [data-key=guild]");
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
try {
  let file = "work/tests/party-save.json";
  const url =
    process.env.GAME_URL ||
    pathToFileURL(process.argv[2] || "dist/index.html").href;
  if (process.argv[3]) {
    const p = await open(1120, pathToFileURL(process.argv[3]).href, file);
    await hall(p, "found");
    await hall(p, "recruit");
    await click(p, "dialog .close");
    await click(p, "#settings");
    const pending = p.waitForEvent("download");
    await click(p, "[data-do=export]");
    file = output + "/previous16.json";
    await (await pending).saveAs(file);
    await p.close();
  }
  for (const width of [1120, 320]) {
    const p = await open(width, url, file);
    if (process.argv[3]) assert.equal((await read(p)).followers, 1);
    else {
      await hall(p, "found");
      await hall(p, "recruit");
    }
    await hall(p, "recruit");
    await hall(p, "branch", 1);
    await hall(p, "branch", 4);
    await hall(p, "facility", 3);
    await hall(p, "settle", 0);
    await hall(p, "settle", 1);
    await hall(p, "facility", 5);
    for (let i = 0; i < 3; i++) await hall(p, "giftHouse", 1);
    await hall(p, "joinPact", 1);
    assert.equal((await read(p)).allyHouse, 2);
    await shot(p, "pact16");
    await hall(p, "facility", 3);
    await hall(p, "marchOn", 2);
    await hall(p, "orderArmy", 2);
    const hp = (await read(p)).gateHP;
    assert.ok(hp > 0);
    await p.reload();
    await p.waitForSelector("canvas");
    await enter(p);
    assert.equal((await read(p)).gateHP, hp);
    await shot(p, "strike16");
    for (let n = 0; n < 6 && (await read(p)).marchOn; n++)
      await click(p, '[data-act=orderArmy]:has-text("克制")');
    assert.equal((await read(p)).warWins, 1);
    await hall(p, "fortify", 2);
    await hall(p, "facility", 5);
    await hall(p, "treaty", 0);
    assert.equal((await read(p)).counterResult[2], 3);
    await hall(p, "facility", 4);
    await shot(p, "rank16");
    await hall(p, "facility", 3);
    await p
      .locator(".warMap")
      .evaluate((e) => e.scrollIntoView({ block: "center" }));
    await shot(p, "map16");
    await p.close();
  }
  assert.deepEqual(errors, []);
  console.log("P16 Chrome OK");
} finally {
  await browser.close();
}
