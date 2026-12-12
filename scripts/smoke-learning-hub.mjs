// Local production build only. Never send student data or make live writes.
import assert from "node:assert/strict";
import { chromium } from "playwright";
import { emptyEnglishProgress } from "../lib/english/progress.ts";
import { getEnglishEpisode } from "../lib/english/catalog.ts";
const base = new URL(process.argv[2] || "http://localhost:3100");
assert.ok(["localhost", "127.0.0.1", "[::1]"].includes(base.hostname));
const browser = await chromium.launch({ channel: process.env.PW_CHANNEL || undefined });
try {
  const ctx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    reducedMotion: "reduce",
  });
  const errors = [];
  const page = await ctx.newPage();
  page.setDefaultTimeout(8000);
  page.on("pageerror", (err) => errors.push(err.message));
  let reads = 0,
    record = null;
  await ctx.route("**/*", (r) => {
    const req = r.request(),
      url = new URL(req.url());
    if (url.origin !== base.origin || !["GET", "HEAD"].includes(req.method())) return r.abort();
    if (url.pathname === "/api/english/progress") {
      reads++;
      return r.fulfill({ json: { accountKey: record ? "synthetic" : null, progress: record } });
    }
    return r.continue();
  });
  const go = async (path) => {
    await page.goto(new URL(path, base).href);
    await page.evaluate(() => document.fonts.ready);
  };
  const start = page.locator("main a[aria-disabled]");
  const measure = async (w) => {
    await page.setViewportSize({ width: w, height: 844 });
    await page.evaluate(
      () =>
        new Promise((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
        ),
    );
    const metrics = await page.evaluate(() => ({
      width: document.documentElement.scrollWidth,
      height: document.documentElement.scrollHeight,
      button: Math.round(
        document.querySelector("main a[aria-disabled]").getBoundingClientRect().top,
      ),
    }));
    assert.ok(metrics.width <= w + 1, `${page.url()} at ${w}: ${JSON.stringify(metrics)}`);
    assert.ok(metrics.button + 48 <= 844, `${page.url()} at ${w}: ${JSON.stringify(metrics)}`);
    return metrics;
  };
  for (const route of ["/", "/en", "/english", "/en/english"]) {
    await go(route);
    await start.waitFor();
    assert.equal(await start.getAttribute("aria-disabled"), "false");
    const count = await page.locator("#library article").count();
    assert.ok(count > 0);
    assert.equal(await page.locator("#library article a").count(), count);
    for (const w of [320, 360, 390, 768, 1280]) {
      const m = await measure(w);
      if (w === 390) console.log("PASS", route, w, m);
    }
  }
  assert.equal(reads, 0, "guest entry should not block on progress");
  await page.setViewportSize({ width: 390, height: 844 });
  await go("/?level=starter");
  assert.match(await start.getAttribute("href"), /level=starter/);
  const menu = page.locator('button[aria-controls="mobile-navigation"]');
  await menu.click();
  await page.locator("#mobile-navigation a").first().waitFor();
  await page.keyboard.press("Shift+Tab");
  assert.ok(
    await page
      .locator("#mobile-navigation a")
      .last()
      .evaluate((el) => document.activeElement === el),
  );
  await page.keyboard.press("Escape");
  assert.equal(await menu.getAttribute("aria-expanded"), "false");
  assert.ok(await menu.evaluate((el) => document.activeElement === el));
  const level = page.locator("main header summary");
  await level.click();
  await page.locator("input[value=challenge]").check();
  await page.waitForURL(/level=challenge/);
  await page.keyboard.press("Escape");
  assert.ok(await level.evaluate((el) => document.activeElement === el && !el.parentElement.open));
  await page.reload();
  assert.match(await start.getAttribute("href"), /level=challenge/);
  await go("/english");
  const tools = page.locator("main nav details");
  await tools.locator("summary").click();
  await tools.locator("a").first().focus();
  await page.keyboard.press("Escape");
  assert.ok(
    await tools.evaluate(
      (el) => !el.open && document.activeElement === el.querySelector("summary"),
    ),
  );
  console.log("PASS level reload, Escape, keyboard focus and menu wrap");
  await ctx.addCookies([{ name: "session", value: "local-test-only", url: base.origin }]);
  record = emptyEnglishProgress();
  await go("/");
  await page.locator('#journey a[href="/english/journal"]').waitFor();
  assert.equal(await page.locator("#journey progress").count(), 0);
  console.log("PASS new account", await measure(390));
  const item = getEnglishEpisode("closed-bookshop");
  record.xp = 10;
  record.episodes[item.id] = {
    completedTasks: [item.tasks[0].id],
    updatedAt: new Date().toISOString(),
    level: "starter",
  };
  const simulateReturn = () =>
    page.evaluate(() => {
      window.dispatchEvent(new Event("blur"));
      window.dispatchEvent(new Event("focus"));
      document.dispatchEvent(new Event("visibilitychange"));
      window.dispatchEvent(new Event("focus"));
    });
  const before = reads;
  await simulateReturn();
  await page.locator("#journey progress").waitFor();
  assert.match(await start.getAttribute("href"), /closed-bookshop\?level=starter/);
  console.log("PASS returning learner", await measure(390));
  assert.equal(reads, before + 1);
  record = null;
  await simulateReturn();
  await page.locator('#journey a[href^="/login"]').waitFor();
  assert.equal(await page.locator("#journey progress").count(), 0);
  assert.equal(reads, before + 2);
  assert.deepEqual(errors, []);
  console.log("PASS one read per return and no account data after logout");
} finally {
  await browser.close();
}
