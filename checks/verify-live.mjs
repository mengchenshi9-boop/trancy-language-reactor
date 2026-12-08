// verify-live.mjs — this site's own functional gate, run by verify_live on the
// deployed copy (SHIPSITE_URL env var). Chromium and WebKit each run it; the
// mobile 390×844 pass runs in Chromium (without WebGPU, as on most phones).
import { chromium, webkit } from "playwright";

const BASE = process.env.SHIPSITE_URL || "http://localhost:4173";
const BROWSER = process.env.SHIPSITE_BROWSER || "chromium";
const results = { controls: [], downloads: [], overflow: [], consoleErrors: [], failedRequests: [] };
let failed = false;
function ok(name, cond, detail) {
  results.controls.push({ name, ok: Boolean(cond), detail });
  if (!cond) failed = true;
}

const ROUTES = ["/", "/youtube-shuangyu-zimu/", "/trancy-vs-language-reactor/", "/tuijian/", "/kuozhan/", "/methodology/", "/updates/", "/about/", "/contact/", "/privacy/", "/terms/"];

async function collect(page, tag) {
  page.on("console", (m) => {
    const t = m.text();
    if (m.type() === "error" && !t.includes("[Report Only]") && !t.includes("report-only")) results.consoleErrors.push(`${tag}: ${t.slice(0, 160)}`);
  });
  page.on("requestfailed", (r) => {
    if (!r.url().startsWith(BASE)) return;
    // A pagehide beacon cancelled because the test closes the page is not a
    // network failure; any other error text counts.
    const err = r.failure()?.errorText || "";
    if (r.url().includes("/api/_site/events") && /closed|destroyed|aborted|cancel/i.test(err)) return;
    results.failedRequests.push(`${tag}: ${r.url().slice(0, 120)} ${err}`);
  });
  page.on("response", (r) => {
    if (r.url().startsWith(BASE) && r.status() >= 400) results.failedRequests.push(`${tag}: ${r.status()} ${r.url().slice(0, 120)}`);
  });
}

async function runCalculator(page, tag, videos, minutes, pdf) {
  await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
  await page.fill('[data-tool-input="videos"]', String(videos));
  await page.fill('[data-tool-input="minutes"]', String(minutes));
  await page.fill('[data-tool-input="pdf"]', String(pdf));
  const btn = page.locator('[data-jtbd-action="calculate"]');
  ok(`${tag} calc button enabled`, await btn.isEnabled(), ((await btn.textContent()) || "").trim().slice(0, 20));
  await btn.click();
  const summary = page.locator(".summary");
  await summary.waitFor({ state: "visible", timeout: 10000 });
  const text = ((await summary.textContent()) || "").trim();
  ok(`${tag} result summary non-empty`, text.length > 10, text.slice(0, 60));
  const steps = ((await page.locator(".calc-steps").textContent()) || "").trim();
  ok(`${tag} calc explains video count`, steps.includes("52 周 ÷ 12"), "每周×52÷12 说明在结果里");
  const end = page.locator(".result-end");
  ok(`${tag} results table end visible`, await end.isVisible(), "表格收尾行存在");
  await page.fill('[data-tool-input="minutes"]', String(minutes + 30));
  await page.locator('[data-jtbd-action="calculate"]').click();
  const text2 = ((await page.locator(".summary").textContent()) || "").trim();
  ok(`${tag} result follows new input`, text2 !== text, "改输入后摘要变化");
}

async function exportPdf(page, tag) {
  const [download] = await Promise.all([
    page.waitForEvent("download", { timeout: 15000 }),
    page.locator("button.quiet", { hasText: "下载结论（PDF）" }).first().click(),
  ]);
  const path = await download.path();
  const { readFileSync } = await import("node:fs");
  const buf = readFileSync(path);
  const good = buf.length > 200 && buf.subarray(0, 4).toString("latin1") === "%PDF";
  ok(`${tag} pdf export`, good, `%PDF ${buf.length}B`);
  results.downloads.push({ name: `pdf-${tag}`, ok: good, type: "%PDF", bytes: buf.length });
}

async function contactForm(page, tag) {
  await page.goto(`${BASE}/contact/`, { waitUntil: "networkidle" });
  await page.fill('input[name="email"]', `verify-${Date.now()}@example.com`);
  await page.fill('textarea[name="message"]', "verify-live 自动测试：请忽略这条留言。");
  await Promise.all([
    page.waitForResponse((r) => r.url().includes("/api/_site/contact"), { timeout: 15000 }),
    page.locator('form[data-shipsite-contact] button[type="submit"], form[data-shipsite-contact] button').first().click(),
  ]);
  const status = await page.locator('[data-shipsite-status]').textContent().catch(() => "");
  ok(`${tag} contact stored`, /已|成功|收到|存/.test(status || ""), (status || "").trim().slice(0, 60));
}

if (BROWSER === "chromium") {
  const browser = await chromium.launch();
  // — desktop 1440×900 —
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await collect(page, "desktop");
  const overflow = [];
  for (const route of ROUTES) {
    const resp = await page.goto(`${BASE}${route}`, { waitUntil: "networkidle" });
    ok(`route ${route}`, Boolean(resp && resp.status() === 200), `status ${resp ? resp.status() : "?"}`);
    const sw = await page.evaluate(() => document.documentElement.scrollWidth);
    if (sw > 1440) overflow.push(`${route}: ${sw}`);
  }
  results.overflow = overflow;
  ok("no overflow at 1440", overflow.length === 0, overflow.join("; ").slice(0, 120));

  await runCalculator(page, "desktop", 3, 20, 2);
  await exportPdf(page, "desktop");
  const resetBtn = page.locator("button.quiet", { hasText: "重算" }).first();
  if (await resetBtn.count()) {
    await resetBtn.click();
    ok("reset clears result", (await page.locator(".summary").count()) === 0, "重算后结果区清空");
  }
  await contactForm(page, "desktop");

  await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
  const firstScreen = await page.evaluate(() => {
    const els = ['[data-tool-input="videos"]', '[data-jtbd-action="calculate"]']
      .map((s) => document.querySelector(s)).filter(Boolean);
    return els.every((el) => el.getBoundingClientRect().bottom <= window.innerHeight);
  });
  ok("first screen shows inputs+button at 1440", firstScreen, "额度换算器首屏完整");
  await ctx.close();

  // — phone 390×844, no WebGPU —
  const mctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const mpage = await mctx.newPage();
  await mpage.addInitScript(() => { delete Navigator.prototype.gpu; });
  await collect(mpage, "phone");
  await mpage.goto(`${BASE}/`, { waitUntil: "networkidle" });
  const msw = await mpage.evaluate(() => document.documentElement.scrollWidth);
  ok("no overflow at 390", msw <= 390, `scrollWidth ${msw}`);
  const toolVisible = await mpage.evaluate(() => {
    const el = document.querySelector('[data-capability="quota-calculator"]');
    if (!el) return false;
    return el.getBoundingClientRect().top < window.innerHeight;
  });
  ok("tool on phone first screen", toolVisible, "额度换算器在手机首屏");
  await runCalculator(mpage, "phone", 2, 25, 1);
  await exportPdf(mpage, "phone");
  await contactForm(mpage, "phone");
  await mctx.close();
  await browser.close();
} else {
  // WebKit: the core flow once
  const browser = await webkit.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await collect(page, "webkit");
  await runCalculator(page, "webkit", 4, 18, 3);
  await exportPdf(page, "webkit");
  await contactForm(page, "webkit");
  await browser.close();
}

ok("no console errors", results.consoleErrors.length === 0, results.consoleErrors.join(" | ").slice(0, 160));
ok("no failed same-origin requests", results.failedRequests.length === 0, results.failedRequests.join(" | ").slice(0, 160));

console.log("VERIFY_LIVE " + JSON.stringify({
  controls: results.controls,
  downloads: results.downloads,
  overflow: results.overflow,
  consoleErrors: results.consoleErrors,
  failedRequests: results.failedRequests,
}));
process.exit(failed ? 1 : 0);
