const { chromium } = require("playwright");
const BASE = "http://localhost:4173";
const VP = { phone: { width: 390, height: 844 }, tablet: { width: 820, height: 1180 }, laptop: { width: 1366, height: 800 }, wide: { width: 2200, height: 1100 } };
const errors = [];
(async () => {
  const browser = await chromium.launch();
  async function login(page, email) {
    await page.goto(BASE + "/login"); await page.fill("#email", email); await page.fill("#password", "Demo@12345"); await page.click("button.btn.gold");
    await page.waitForURL(/\/app/, { timeout: 8000 });
  }
  const jobs = [
    ["landing", null, "/"],
    ["login", null, "/login"],
    ["client-projects", "client@demo.com", "/app/client"],
    ["client-new", "client@demo.com", "/app/client/new"],
    ["client-project", "client@demo.com", "/app/client/projects/1"],
    ["client-marketing", "client@demo.com", "/app/client/marketing"],
    ["free-overview", "freelancer@demo.com", "/app/freelancer"],
    ["free-offers", "freelancer@demo.com", "/app/freelancer/offers"],
    ["free-task", "freelancer@demo.com", "/app/freelancer/tasks/1"],
    ["admin-overview", "admin@alalamia.com", "/app/admin"],
    ["admin-projects", "admin@alalamia.com", "/app/admin/projects"],
    ["admin-tasks", "admin@alalamia.com", "/app/admin/tasks"],
    ["support-ticket", "client@demo.com", "/app/support/1"],
    ["notifications", "client@demo.com", "/app/notifications"],
  ];
  for (const [vpName, vp] of Object.entries(VP)) {
    for (const [name, email, path] of jobs) {
      if (vpName !== "laptop" && !["landing","client-projects","free-task","admin-projects","client-new"].includes(name)) continue;
      const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 1 });
      const page = await ctx.newPage();
      page.on("console", (m) => { if (["error", "warning"].includes(m.type())) errors.push(`[${vpName}/${name}] ${m.type()}: ${m.text()}`); });
      page.on("pageerror", (e) => errors.push(`[${vpName}/${name}] pageerror: ${e.message}`));
      try {
        if (email) await login(page, email);
        await page.goto(BASE + path); await page.waitForLoadState("networkidle"); await page.waitForTimeout(250);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1);
        if (overflow) errors.push(`[${vpName}/${name}] HORIZONTAL OVERFLOW`);
        await page.screenshot({ path: `shots/${vpName}-${name}.png`, fullPage: vpName === "phone" });
      } catch (e) { errors.push(`[${vpName}/${name}] FAILED ${e.message.split("\n")[0]}`); }
      await ctx.close();
    }
  }
  await browser.close();
  console.log(errors.length ? errors.join("\n") : "no console errors, no overflow");
})();
