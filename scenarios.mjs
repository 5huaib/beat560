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
  await click("home");
  await click("guide");
  await click("start");
  for (let action of ["Challan", "Impound", "Release"]) {
    await p.evaluate(async (action) => {
      const traffic = window.fleet;
      for (let a of traffic)
        if (a.lane === 5 && a.z > -90 && a.z < -56) a.z = -106;
      let v = traffic.find(
        (a) => a.lane === 5 && a.mode === "drive" && a.z < -64,
      );
      v.z = -61;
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
    if (action === "Challan") {
      await p.waitForTimeout(900);
      const [x, y] = await p.evaluate(() => {
        let pt = window.fleet.find((v) => v.target === 0).g.position.clone();
        pt.y = 1;
        pt.project(window.eye);
        return [((1 + pt.x) * innerWidth) / 2, ((1 - pt.y) * innerHeight) / 2];
      });
      await p.mouse.click(x, y);
      await click("stop");
    } else
      await p.evaluate(() => {
        window.dispatchEvent(new KeyboardEvent("keydown", { code: "Space" }));
        document.querySelector("[data-id=stop]").click();
      });
    await p.waitForSelector(".terminal");
    console.log((await p.textContent("main")).slice(0, 145));
    assert(await button("Impound").isDisabled());
    if (action === "Challan") await click("report");
    for (let i = 0; i < 7; i++) await click("d" + i);
    await click("pay");
    assert((await p.textContent("main")).includes("120 credits paid"));
    await click("verify");
    assert.equal(await button("Impound").isDisabled(), action !== "Impound");
    if (action !== "Release") await click(action === "Challan" ? "f6" : "f8");
    await click(action);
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
