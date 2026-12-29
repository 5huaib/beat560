import { mkdir } from "node:fs/promises";
import { chromium } from "playwright";
await mkdir("test-results", { recursive: true });
let b = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  let p = await b.newPage({ viewport: { width: 1280, height: 800 } });
  p.on("pageerror", (e) => console.log(e.message.slice(0, 180)));
  p.on("console", (m) => {
    if (m.type() === "error") console.log(m.text().slice(0, 140));
  });
  await p.goto(process.env.GAME_URL || "http://127.0.0.1:5173");
  let shot = async (n) => {
    await p.waitForTimeout(1000);
    await p.screenshot({ path: "test-results/" + n + ".jpg", quality: 90 });
  };
  let click = (id) =>
    p.locator('[data-id="' + id + '"]').click({ timeout: 6000 });
  await shot("menu");
  await click("guide");
  await click("start");
  await p.mouse.move(490, 430);
  await p.mouse.down();
  await p.mouse.move(600, 440, { steps: 6 });
  await p.mouse.up();
  await p.mouse.wheel(0, -100);
  await p.evaluate(() => document.exitPointerLock());
  await click("reset");
  await shot("patrol");
  for (let i = 0; i < 20 && !(await p.locator("#mark").count()); i++) {
    await p.keyboard.press("Space");
    await p.waitForTimeout(300);
  }
  await click("stop");
  await p.waitForSelector(".terminal");
  await shot("check");
  for (let i = 0; i < 7; i++) await click("d" + i);
  if (await p.locator("[data-id=pay]").count()) await click("pay");
  await click("verify");
  await click("Release");
  await click("observe");
  console.log("completed");
} finally {
  await b.close();
}
