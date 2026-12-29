import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await b.newPage({ viewport: { width: 1100, height: 720 } });
  p.setDefaultTimeout(30000);
  p.on("pageerror", (e) => console.log("ERROR", e.message));
  await p.addInitScript(() => {
    let raf = window.requestAnimationFrame.bind(window);
    window.skip = 0;
    window.requestAnimationFrame = (fn) => raf((t) => fn(t + window.skip));
  });
  await p.route(/\/traffic\.ts(\?.*)?$/, async (route) => {
    const response = await route.fetch();
    await route.fulfill({
      response,
      body: (await response.text()) + "\nwindow.fleet=traffic;\n",
    });
  });
  await p.route(/\/world\.ts(\?.*)?$/, async (route) => {
    let response = await route.fetch();
    await route.fulfill({
      response,
      body: (await response.text()) + "\nwindow.eye=camera;\n",
    });
  });
  await p.goto("http://127.0.0.1:5173");
  const button = (id) => p.locator('[data-id="' + id + '"]'),
    click = (id) => button(id).evaluate((el) => el.click());
  await click("settings");
  await click("mute");
  await click("quality");
  await click("quality");
  await click("home");
  await click("guide");
  await click("start");
  for (let action of ["Challan", "Impound", "Release", "Unpaid"]) {
    await p.evaluate(async (action) => {
      const traffic = window.fleet;
      let side = action === "Impound" ? -5 : 5;
      for (let a of traffic) if (Math.abs(a.z + 53) < 54) a.z = -137;
      let v = traffic.find((a) => a.lane === side && a.mode === "drive");
      v.z = side < 0 ? -39 : -61;
      v.offset = side;
      v.g.scale.setScalar(1);
      window.fixture = v;
      v.speed = v.target = 0;
      let issue = action === "Challan" ? [6] : action === "Impound" ? [8] : [];
      Object.assign(v.r, {
        issues: issue,
        has: (i) => issue.includes(i),
        answer: action,
        pending: 1,
        bribe: action === "Challan",
      });
      v.r.cards[6] = "Parking · 120 credits";
      v.r.cards[4] = action === "Challan" ? "Expired" : "Valid";
      v.r.cards[3] = action === "Impound" ? "FX 00000" : v.r.plate;
    }, action);
    await click("reset");
    if (action === "Impound") {
      await p.mouse.move(960, 340);
      await p.mouse.down();
      await p.mouse.move(140, 340, { steps: 6 });
      await p.mouse.up();
    }
    await p.waitForTimeout(1100);
    const [x, y] = await p.evaluate(() => {
      let pt = window.fixture.g.position.clone();
      pt.y = 1;
      pt.project(window.eye);
      return [((1 + pt.x) * innerWidth) / 2, ((1 - pt.y) * innerHeight) / 2];
    });
    console.log("aim", action, Math.round(x), Math.round(y));
    assert(x > 0 && x < 1100 && y > 0 && y < 720);
    await p.mouse.click(x, y);
    await click("stop");
    await p.waitForSelector(".terminal");
    console.log((await p.textContent("main")).slice(0, 145));
    assert(await button("Impound").isDisabled());
    if (action === "Challan") await click("report");
    for (let i = 0; i < 7; i++) await click("d" + i);
    if (action !== "Unpaid") {
      await click("pay");
      assert((await p.textContent("main")).includes("120 credits paid"));
    }
    await click("verify");
    assert.equal(await button("Impound").isDisabled(), action !== "Impound");
    if (action !== "Release") await click(action === "Challan" ? "f6" : "f8");
    if (action === "Unpaid") {
      await click("f8");
      await click("f0");
      await click("f6");
      await click("Challan");
      assert((await p.textContent("main")).includes("Total due 770"));
      await click("outstanding");
      assert((await p.textContent("main")).includes("Outstanding"));
      assert((await p.textContent("main")).includes("Review decision"));
      await click("observe");
      console.log("disputed unpaid fine passed");
      continue;
    }
    await click(action);
    if (action === "Challan") await click("settle");
    if (action === "Impound") await click("confirmHold");
    assert((await p.textContent("main")).includes("Correct decision"));
    if (action === "Challan")
      assert((await p.textContent("main")).includes("350 credits issued"));
    console.log(action, "passed");
    await click("observe");
  }
  await p.evaluate(() => (window.skip = 301000));
  await button("restart").waitFor();
  console.log(await p.textContent("main"));
  await click("restart");
  assert((await p.textContent("main")).includes("0 pts"));
} finally {
  await b.close();
}
