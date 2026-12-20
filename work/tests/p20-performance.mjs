import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";

const browser = await chromium.launch(
  process.env.BROWSER_BIN
    ? { executablePath: process.env.BROWSER_BIN }
    : { channel: "chrome" },
);
try {
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (["error", "warning"].includes(m.type())) errors.push(m.text());
  });
  await page.addInitScript(() => {
    window.calls = window.notes = 0;
    const ctx = CanvasRenderingContext2D.prototype;
    for (const name of ["drawImage", "fillRect", "fill"]) {
      const original = ctx[name];
      ctx[name] = function (...args) {
        if (this.canvas.isConnected) window.calls++;
        return original.apply(this, args);
      };
    }
    const create = AudioContext.prototype.createOscillator;
    AudioContext.prototype.createOscillator = function () {
      window.notes++;
      return create.call(this);
    };
  });
  await page.goto(pathToFileURL("dist/index.html").href);
  await page.waitForSelector("canvas");
  await page.click("#settings");
  await page.click('[data-do="fxVolume"][data-i="0"]');
  await page.click('[data-do="music"]');
  await page.click("dialog .close");
  await page.evaluate(() => (window.notes = 0));
  await page.waitForFunction(() => window.notes >= 2, null, { timeout: 4000 });
  await page.keyboard.press("p");
  await page.waitForTimeout(250);
  const paused = await page.evaluate(() => window.notes);
  await page.waitForTimeout(950);
  assert.equal(await page.evaluate(() => window.notes), paused);
  const draws = [];
  for (const i of [0, 1, 2]) {
    await page.click("#settings");
    await page.click('[data-do="detail"][data-i="' + i + '"]');
    await page.click("dialog .close");
    await page.waitForTimeout(350);
    draws.push(
      await page.evaluate(async () => {
        const frame = () => new Promise(requestAnimationFrame);
        await frame();
        window.calls = 0;
        for (let i = 0; i < 48; i++) await frame();
        return window.calls / 48;
      }),
    );
  }
  console.log("Canvas calls/frame (drawImage, fillRect, fill)", draws);
  assert.ok(draws[0] > draws[1] && draws[1] > draws[2] && draws[2] > 0);
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
