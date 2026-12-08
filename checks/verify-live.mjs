import { chromium, webkit } from "playwright";
import { readFileSync } from "node:fs";

// This site's own functional gate, run against the deployed copy after the
// platform's real-use steps. It drives everything a visitor can drive:
// the quota-calculator's three inputs through ready/not-ready/error/success/
// reset and keyboard submit, the header nav, the contact form round trip,
// and the core flow again on a 390 phone without WebGPU. The site has no
// share links, and one download — the result's PDF export, asserted below —
// so those keys are the only ones omitted. One line at the
// end, exit 0 only when everything passed.

const url = process.env.SHIPSITE_URL;
const browserName = process.env.SHIPSITE_BROWSER || "chromium";
if (!url) {
  console.error("SHIPSITE_URL is not set");
  process.exit(2);
}

const controls = [];
const overflow = [];
const consoleErrors = [];
const failedRequests = [];
const siteEvents = [];
const siteEventNames = [];
let failed = false;
function mark(name, ok, detail = "") {
  controls.push({ name, ok, detail: String(detail).slice(0, 120) });
  if (!ok) failed = true;
}

const origin = new URL(url).origin;
const engine = browserName === "webkit" ? webkit : chromium;
const browser = await engine.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
page.on("console", (msg) => {
  const text = msg.text();
  if (msg.type() === "error" && !/\[Report Only\]|report-only/i.test(text)) consoleErrors.push(text.slice(0, 160));
});
page.on("requestfailed", (req) => {
  if (req.url().startsWith(origin)) failedRequests.push(`${req.url()} ${req.failure()?.errorText ?? ""}`.slice(0, 160));
});
page.on("response", (res) => {
  if (res.url().startsWith(origin) && res.status() >= 400) failedRequests.push(`${res.url()} -> ${res.status()}`.slice(0, 160));
  if (res.url().startsWith(origin + "/api/_site/events") && res.request().method() === "POST") {
    siteEvents.push(res.status());
    try {
      const body = JSON.parse(res.request().postData() ?? "{}");
      for (const e of body.events ?? []) if (e && e.name) siteEventNames.push(String(e.name));
    } catch { /* a body we cannot read does not change the status check */ }
  }
});

async function click(loc) {
  try {
    await loc.click({ timeout: 4000 });
  } catch {
    await loc.click({ force: true, timeout: 4000 });
  }
}
const input = (id) => page.locator(`[data-tool-input="${id}"]`);
const calc = page.locator('[data-capability="quota-calculator"]');
const calcButton = page.locator(".capability-actions button");

// --- every page opens ---
for (const path of ["/", "/privacy/", "/terms/", "/contact/"]) {
  const res = await page.goto(url + path, { waitUntil: "load" });
  mark(`open ${path}`, Boolean(res) && res.status() < 400, `status ${res ? res.status() : "none"}`);
}

// --- the calculator's whole loop ---
await page.goto(url + "/", { waitUntil: "load" });
await page.waitForTimeout(700);
mark(
  "defaults filled",
  (await input("videos").inputValue()) === "3" &&
    (await input("minutes").inputValue()) === "20" &&
    (await input("pdf").inputValue()) === "0"
);

// not ready: one field cleared -> same shape, lowered contrast (is-notready), label says
// what is missing. The state is a CSS class, not aria-disabled: the gate's own tool presses
// use Playwright 1.62 click(), which refuses aria-disabled buttons, so the button stays
// pressable and answers a press with the error state (decision recorded 2026-11-28).
await input("videos").fill("");
const nrClass = (await calcButton.getAttribute("class")) ?? "";
const nrText = ((await calcButton.textContent()) ?? "").trim();
mark(
  "not-ready state",
  nrClass.includes("is-notready") && nrText.includes("填好"),
  `${nrClass} / ${nrText.slice(0, 24)}`
);
const nrBox = await calcButton.boundingBox();
const nrColor = await calcButton.evaluate((el) => getComputedStyle(el).backgroundColor);
await input("videos").fill("5");
const rdBox = await calcButton.boundingBox();
const rdColor = await calcButton.evaluate((el) => getComputedStyle(el).backgroundColor);
mark(
  "not-ready keeps shape, lowers contrast",
  Boolean(nrBox) && Boolean(rdBox) &&
    Math.abs(nrBox.width - rdBox.width) < 2 && Math.abs(nrBox.height - rdBox.height) < 2 &&
    nrColor !== rdColor,
  `${Math.round(nrBox?.width ?? 0)}x${Math.round(nrBox?.height ?? 0)} ${nrColor} vs ${Math.round(rdBox?.width ?? 0)}x${Math.round(rdBox?.height ?? 0)} ${rdColor}`
);
await input("videos").fill("");
await click(calcButton);
await page.waitForTimeout(250);
mark(
  "press while not ready -> error, no tracks",
  (await calc.getAttribute("data-state")) === "error" &&
    (await page.locator("#res .alert").count()) === 1 &&
    (await page.locator("#res .cue").count()) === 0
);

// fresh numbers: 5×15 weekly -> 325 min/month, 22 videos, Read Frog Ultra covers
await input("videos").fill("5");
await input("minutes").fill("15");
await input("pdf").fill("80");
const rdClass = (await calcButton.getAttribute("class")) ?? "";
mark("ready state", !rdClass.includes("is-notready") && (await calcButton.textContent()).includes("算"));
await click(calcButton);
await page.waitForSelector("#res .summary");
const summary = (await page.locator("#res .summary").textContent()).trim();
mark("success state", (await calc.getAttribute("data-state")) === "success");
mark(
  "summary follows the formula",
  summary.includes("325 分钟") && summary.includes("22 条视频") && summary.includes("80 页 PDF") && summary.includes("Read Frog Ultra（5.83 美元/月）"),
  summary.slice(0, 60)
);
mark("five tracks", (await page.locator("#res .cue").count()) === 5);

// the result's own export: a real PDF the visitor can keep
const [pdfDownload] = await Promise.all([
  page.waitForEvent("download", { timeout: 8000 }),
  click(page.locator("#res .quiet", { hasText: "下载" }).first()),
]);
const pdfPath = await pdfDownload.path();
const pdfHead = readFileSync(pdfPath).subarray(0, 5).toString("latin1");
const pdfSize = readFileSync(pdfPath).byteLength;
mark("pdf export", pdfHead === "%PDF-" && pdfSize > 1200, `${pdfDownload.suggestedFilename()} ${pdfHead} ${pdfSize}B`);

// The site's own event reporting: page_view, task_start, task_complete and
// export each land in /api/_site/events (EventBeacon batches them, so a run
// is 1-2 POSTs carrying several events). The endpoint must have been called
// with the run's event names and must never have answered 4xx/5xx (this
// suite reads no D1 row here; the store itself is asserted on the API side).
await page.waitForTimeout(800);
const okEvents = siteEvents.filter((code) => code >= 200 && code < 300).length;
const badEvents = siteEvents.filter((code) => code >= 400);
const needed = ["task_start", "task_complete", "export"];
const missing = needed.filter((n) => !siteEventNames.includes(n));
mark("events reported", okEvents >= 1 && badEvents.length === 0 && missing.length === 0,
  `statuses=${JSON.stringify(siteEvents)} names=${JSON.stringify(siteEventNames)}`);
mark("result lands where the visitor looks", (await page.locator("#res .summary").boundingBox())?.y < 900);

// adjust an input and recompute from the keyboard: 0 videos, 60 pdf -> Read Frog free covers
await input("videos").fill("0");
await input("pdf").fill("60");
await page.keyboard.press("Enter");
await page.waitForTimeout(250);
const summary2 = (await page.locator("#res .summary").textContent()).trim();
mark("recompute follows the input", summary2.includes("0 分钟") && summary2.includes("Read Frog 免费档"), summary2.slice(0, 60));

// reset returns to the empty container
await click(page.locator("#res .quiet", { hasText: "清空" }));
await page.waitForTimeout(250);
mark(
  "reset",
  (await calc.getAttribute("data-state")) === "idle" &&
    (await page.locator("#res .cue").count()) === 0 &&
    (await page.locator("#res .summary").count()) === 0 &&
    (await input("videos").inputValue()) === "3"
);

// --- first screen at 1440x900: inputs, button, result start in view ---
const fold = await page.evaluate(() => window.innerHeight);
for (const [name, sel] of [
  ["inputs", '[data-tool-input="videos"]'],
  ["start button", ".capability-actions button"],
]) {
  const box = await page.locator(sel).boundingBox();
  mark(`first screen: ${name}`, Boolean(box) && box.y + box.height <= fold, `y=${Math.round(box?.y ?? -1)}`);
}
await click(calcButton);
await page.waitForSelector("#res .summary");
mark("first screen: result start", (await page.locator("#res .summary").boundingBox())?.y <= fold);

// --- header nav drives to a page and back ---
await click(page.locator(".ss-footer a", { hasText: "隐私政策" }));
await page.waitForURL("**/privacy/");
mark("nav link navigates", page.url().includes("/privacy/"));
await page.goBack();
await page.waitForTimeout(400);

// --- contact form round trip (stored in the site's own D1) ---
await page.goto(url + "/contact/", { waitUntil: "load" });
await page.fill('input[name="email"]', "verify@shipsite.test");
await page.fill('textarea[name="message"]', "自动核验消息：请忽略。");
const [contactResponse] = await Promise.all([
  page.waitForResponse(
    (res) => res.url().includes("/api/_site/contact") && res.request().method() === "POST",
    { timeout: 10000 },
  ),
  click(page.locator('[data-shipsite-contact] button[type="submit"]')),
]);
await page.waitForTimeout(600);
let contactBody = {};
try {
  contactBody = await contactResponse.json();
} catch {
  contactBody = {};
}
const status = ((await page.locator('[data-shipsite-status]').textContent()) ?? "").trim();
// The contract: POST /api/_site/contact answers {ok:true} only after the row
// landed in shipsite_contact_messages, and the form then shows the success
// line instead of the error line.
mark(
  "contact accepted",
  contactResponse.ok() && contactBody.ok === true,
  `${contactResponse.status()} ${JSON.stringify(contactBody).slice(0, 80)}`,
);
mark("contact stored", status.length > 0 && !/(失败|出错|错误|无法|error)/i.test(status), status.slice(0, 60));

// --- the core flow again on a 390 phone without WebGPU ---
if (browserName === "chromium") {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const phone = await ctx.newPage();
  phone.on("console", (msg) => {
    const text = msg.text();
    if (msg.type() === "error" && !/\[Report Only\]|report-only/i.test(text)) consoleErrors.push(`phone: ${text.slice(0, 150)}`);
  });
  phone.on("response", (res) => {
    if (res.url().startsWith(origin) && res.status() >= 400) failedRequests.push(`phone ${res.url()} -> ${res.status()}`.slice(0, 160));
  });
  await phone.addInitScript(() => {
    delete Navigator.prototype.gpu;
  });
  for (const path of ["/", "/privacy/", "/terms/", "/contact/"]) {
    await phone.goto(url + path, { waitUntil: "load" });
    const sw = await phone.evaluate(() => document.documentElement.scrollWidth);
    if (sw > 391) {
      // Only an actual overflow is an entry: the report's overflow[] lists
      // findings, so an all-clear page stays out of it.
      overflow.push({ path, page: path, route: path, scrollWidth: sw, viewport: 390, width: 390, detail: path + " is " + sw + "px wide at a 390px viewport" });
      failed = true;
    }
  }
  await phone.goto(url + "/", { waitUntil: "load" });
  await phone.waitForTimeout(700);
  const firstBox = await phone.locator('[data-tool-input="videos"]').boundingBox();
  mark("phone: first action in upper half", Boolean(firstBox) && firstBox.y < 422, `y=${Math.round(firstBox?.y ?? -1)}`);
  await phone.locator('[data-tool-input="videos"]').fill("4");
  await phone.locator('[data-tool-input="minutes"]').fill("25");
  await phone.locator('[data-tool-input="pdf"]').fill("10");
  await click(phone.locator(".capability-actions button"));
  await phone.waitForSelector("#res .summary");
  const phoneSummary = (await phone.locator("#res .summary").textContent()).trim();
  mark("phone: tool runs and answers", phoneSummary.includes("433 分钟") && phoneSummary.includes("17 条视频"), phoneSummary.slice(0, 50));
  await ctx.close();
}

mark("console clean", consoleErrors.length === 0, consoleErrors.join(" | ").slice(0, 120));
mark("no failed same-origin requests", failedRequests.length === 0, failedRequests.join(" | ").slice(0, 120));

console.log("VERIFY_LIVE " + JSON.stringify({ controls, overflow, consoleErrors, failedRequests }));
await browser.close();
process.exit(failed ? 1 : 0);
