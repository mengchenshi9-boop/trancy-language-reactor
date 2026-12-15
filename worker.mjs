// CSP script-src (CSP_SCRIPT_SRC wrangler var):
//   unset / anything else -> no script-src of either kind (the default). The
//                            enforced header still carries base-uri,
//                            object-src, frame-src, frame-ancestors and
//                            form-action on every response.
//   "enforce"             -> script-src joins the enforced header, by an
//                            explicit per-site decision.
// The default used to be Content-Security-Policy-Report-Only with no report
// endpoint: it enforced nothing, reported nowhere, and every browser logged a
// console error about it on every page, which the QA tester reported as the
// site's defect (Mashup Creator run_0a7bd2d5-2e9-infra-qa, 2026-11-14).
// Enforcing by default is not safe yet: the sites' ad and analytics tags load
// scripts the allowlist cannot foresee, and a blocked script is a broken tool
// or lost revenue that nothing on the page reports.
// The enforce allowlist comes from dist/__shipsite/csp.json (written by the
// postbuild generate-csp-manifest.mjs): per-route sha256 hashes for inline
// scripts plus the sanctioned external script hosts, with 'wasm-unsafe-eval'
// and blob: for the in-browser tools (WebAssembly decoders, blob-URL workers
// and audio worklets). A missing manifest or an unmapped route fails open: no
// script-src is sent for that response, with a console note so the gap is
// observable.
const cspManifestCache = new WeakMap();

function loadCspManifest(env, requestUrl) {
  let cached = cspManifestCache.get(env.ASSETS);
  if (!cached) {
    cached = env.ASSETS.fetch(new URL("/__shipsite/csp.json", requestUrl))
      .then(async (response) => {
        if (!response.ok) throw new Error(`status_${response.status}`);
        const manifest = await response.json();
        if (!manifest || typeof manifest !== "object" || typeof manifest.routes !== "object" || manifest.routes === null) {
          throw new Error("malformed_manifest");
        }
        return manifest;
      })
      .catch((error) => {
        console.warn(`csp-manifest-unavailable: withholding script-src (fail-open): ${error?.message ?? error}`);
        return null;
      });
    cspManifestCache.set(env.ASSETS, cached);
  }
  return cached;
}

// Request pathname -> manifest route key. Must stay behavior-identical to
// routeKeyForDistPath in scripts/generate-csp-manifest.mjs.
export function cspRouteKey(pathname) {
  let path = pathname;
  if (path.endsWith("/index.html")) path = path.slice(0, -"/index.html".length);
  else if (path.endsWith(".html")) path = path.slice(0, -".html".length);
  while (path.length > 1 && path.endsWith("/")) path = path.slice(0, -1);
  return path === "" ? "/" : path;
}

// huggingface.co answers a model download whose Referer is a *.workers.dev
// page with a 404 and no CORS header, while the same request with no Referer,
// or with a custom-domain or pages.dev Referer, gets its CDN redirect and
// Access-Control-Allow-Origin (measured 2026-11-17). Under
// strict-origin-when-cross-origin every preview's on-device model failed to
// load and the tool fell back silently (Mashup Creator HTDemucs). A page on
// workers.dev (previews, dev Workers, a site with no domain yet) therefore
// sends no Referer off its own origin; a site on its own domain keeps the
// default policy, so ad networks, partners' referral reports and API keys
// restricted by referrer still see where the visitor came from. Must stay
// behavior-identical to referrerPolicyFor in worker.backend.mjs.
export function referrerPolicyFor(requestUrl) {
  let host = "";
  try { host = new URL(requestUrl).hostname.toLowerCase(); } catch { /* unparsable: strictest */ return "same-origin"; }
  return host === "workers.dev" || host.endsWith(".workers.dev") ? "same-origin" : "strict-origin-when-cross-origin";
}

// Search hygiene the asset layer leaves out (claude-seo audit of Beat Maker,
// 2026-11-18). Must stay behavior-identical to the same functions in
// worker.backend.mjs.
// - A visitor or crawler on plain http is sent to https once, permanently.
//   HSTS only works after a first https visit, and http answered 200, so
//   every page also existed at a second, insecure URL. Local hosts
//   (wrangler dev, the local stack) keep http.
export function httpsRedirectFor(requestUrl) {
  let url;
  try { url = new URL(requestUrl); } catch { return null; }
  if (url.protocol !== "http:") return null;
  const host = url.hostname.toLowerCase();
  if (host === "localhost" || host.endsWith(".localhost") || /^[\d.]+$/.test(host) || host.startsWith("[")) return null;
  url.protocol = "https:";
  return url.toString();
}

// - A page or crawler request is moved with 301. Any other method (a
//   webhook or form POST sent to http) gets 308, because a 301 lets the
//   client resend it as a GET without its body.
export function httpsRedirectStatus(method) {
  return method === "GET" || method === "HEAD" ? 301 : 308;
}

// - The asset layer's trailing-slash redirect (/pricing -> /pricing/) is a
//   307, which says "temporary"; the slash URL is the canonical one for
//   good, so the redirect says so (308 keeps the method like 307 does).
export function permanentRedirectStatus(status) {
  return status === 307 ? 308 : status;
}

// - Next's hashed build output (/_next/static/), and the platform files
//   emit-static-assets.mjs names by their hash (/__shipsite/static/), never
//   change under their name, yet they were served max-age=0, so every page
//   view re-checked every script and stylesheet. Hashed files are cached for
//   a year, on a 304 too, since a revalidation answer replaces the cached
//   headers.
export function cacheControlFor(pathname, status) {
  return (status === 200 || status === 304) && (pathname.startsWith("/_next/static/") || pathname.startsWith("/__shipsite/static/")) ? "public, max-age=31536000, immutable" : null;
}

// The site's own API surface. Two write paths, both landing in D1 (env.DB,
// one database per environment): the contact message (its status line on
// /contact/ says whether it was stored) and the first-party measurement
// events. A visitor who opens either endpoint in a browser follows a
// redirect to the page that explains it, never a raw JSON answer.
const JSON_HEADERS = { "Content-Type": "application/json; charset=utf-8", "X-Content-Type-Options": "nosniff" };

function jsonResponse(body, status) {
  return new Response(JSON.stringify(body), { status, headers: JSON_HEADERS });
}

const EMAIL_SHAPE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// The D1 tables the site promises to write. The same SQL lives in
// migrations/0003 and /0004; running it here too means a Worker deployed
// before the migration still stores rows instead of answering 503.
const CONTACT_TABLE_SQL = `CREATE TABLE IF NOT EXISTS shipsite_contact_messages (
  id TEXT PRIMARY KEY,
  path TEXT NOT NULL DEFAULT '/contact/',
  payload TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
)`;

const EVENTS_TABLE_SQL = `CREATE TABLE IF NOT EXISTS shipsite_events (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL DEFAULT '',
  path TEXT NOT NULL DEFAULT '',
  payload TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
)`;

// "msg_" + 16 lowercase hex / "evt_" + 16 lowercase hex, the id shape the
// site's checks read back from D1.
function newRowId(prefix) {
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  return prefix + Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function storeContactMessage(request, env) {
  let payload = null;
  try {
    payload = await request.json();
  } catch {
    return jsonResponse({ ok: false, error: "invalid_json" }, 400);
  }
  const email = typeof payload?.email === "string" ? payload.email.trim().slice(0, 200) : "";
  const message = typeof payload?.message === "string" ? payload.message.trim() : "";
  const name = typeof payload?.name === "string" ? payload.name.trim().slice(0, 200) : "";
  if (!EMAIL_SHAPE.test(email)) return jsonResponse({ ok: false, error: "invalid_email" }, 400);
  if (!message) return jsonResponse({ ok: false, error: "empty_message" }, 400);
  if (message.length > 8000) return jsonResponse({ ok: false, error: "message_too_long" }, 400);
  if (!env.DB) return jsonResponse({ ok: false, error: "storage_unavailable" }, 503);
  const row = { email, message, ...(name ? { name } : {}) };
  const id = newRowId("msg_");
  try {
    await env.DB.prepare(CONTACT_TABLE_SQL).run();
    const result = await env.DB
      .prepare("INSERT INTO shipsite_contact_messages (id, path, payload) VALUES (?1, ?2, ?3)")
      .bind(id, "/contact/", JSON.stringify(row))
      .run();
    const changes = Number(result?.meta?.changes ?? 0);
    if (changes < 1) {
      console.warn(`contact-store-no-row: id=${id} changes=${changes}`);
      return jsonResponse({ ok: false, error: "storage_write_failed" }, 503);
    }
  } catch (error) {
    console.warn(`contact-store-failed: ${error?.message ?? error}`);
    return jsonResponse({ ok: false, error: "storage_write_failed" }, 503);
  }
  return jsonResponse({ ok: true, id }, 200);
}

// The site's own first-party measurement: in-page events POST here and land
// in D1 next to the contact messages, one row per event, with the JSON body
// kept verbatim beside the parsed name and page path. One event object or a
// short batch both work; the answer says how many rows were stored.
async function storeAnalyticsEvent(request, env) {
  let payload = null;
  try {
    payload = await request.json();
  } catch {
    return jsonResponse({ ok: false, error: "invalid_json" }, 400);
  }
  // The site's helper batches as { events: [...] }: unwrap it, so a batch lands one row per event with its name.
  const entries = Array.isArray(payload) ? payload : Array.isArray(payload?.events) ? payload.events : [payload];
  if (entries.length > 20) {
    return jsonResponse({ ok: false, error: "too_many_events" }, 400);
  }
  const rows = [];
  for (const entry of entries) {
    if (!entry || typeof entry !== "object" || Array.isArray(entry)) {
      return jsonResponse({ ok: false, error: "invalid_event" }, 400);
    }
    const serialized = JSON.stringify(entry);
    if (serialized.length > 2000) {
      return jsonResponse({ ok: false, error: "event_too_large" }, 400);
    }
    const name = typeof entry.name === "string" ? entry.name.trim().slice(0, 120) : "";
    const path = typeof entry.path === "string" ? entry.path.trim().slice(0, 500) : "";
    rows.push({ name, path, serialized });
  }
  if (!rows.length) {
    return jsonResponse({ ok: false, error: "no_event" }, 400);
  }
  if (!env.DB) {
    return jsonResponse({ ok: false, error: "storage_unavailable" }, 503);
  }
  try {
    await env.DB.prepare(EVENTS_TABLE_SQL).run();
    const results = await env.DB.batch(
      rows.map((row) =>
        env.DB.prepare(
          "INSERT INTO shipsite_events (id, name, path, payload) VALUES (?1, ?2, ?3, ?4)"
        ).bind(newRowId("evt_"), row.name, row.path, row.serialized)
      )
    );
    const stored = results.reduce((total, result) => total + Number(result?.meta?.changes ?? 0), 0);
    if (stored < 1) {
      console.warn(`event-store-no-row: changes=${stored}`);
      return jsonResponse({ ok: false, error: "storage_write_failed" }, 503);
    }
    return jsonResponse({ ok: true, stored }, 200);
  } catch (error) {
    console.warn(`event-store-failed: ${error?.message ?? error}`);
    return jsonResponse({ ok: false, error: "storage_write_failed" }, 503);
  }
}

// Public hashed CSS rides the edge cache so a deploy that changes the hash
// still serves the old stylesheet to a visitor holding the old HTML: on a
// production 404 for a hashed CSS path the last cached copy is restored, and
// every fresh 200 copy is cached for that. Preview environments and anything
// but a plain GET of a hashed CSS path pass through untouched; cache trouble
// never blocks asset delivery.
export async function retainedStyle(request, response, env, ctx) {
  const url = new URL(request.url);
  if (env.SHIPSITE_ENVIRONMENT !== "production" || request.method !== "GET" || url.search ||
      request.headers.has("Authorization") || request.headers.has("Range") ||
      !/^\/(?:_next\/static\/(?:chunks|css)|__shipsite\/static)\/(?:recipe\.)?[a-z0-9_-]{8,}\.css$/i.test(url.pathname)) return response;
  try {
    const cache = globalThis.caches?.default;
    if (!cache) return response;
    if (response.status === 404) {
      const old = await cache.match(url.href);
      if (old?.status === 200 && old.headers.get("X-Shipsite-Style") === "1" && /^text\/css\b/i.test(old.headers.get("Content-Type"))) return old;
    }
    if (ctx?.waitUntil && response.status === 200 && /^text\/css\b/i.test(response.headers.get("Content-Type")) &&
        !response.headers.has("Set-Cookie") && !/private|no-store/i.test(response.headers.get("Cache-Control"))) {
      const copy = new Response(response.clone().body, { headers: {
        "Content-Type": "text/css; charset=utf-8", "Cache-Control": "public, max-age=2592000, immutable", "X-Shipsite-Style": "1",
      } });
      ctx.waitUntil(cache.put(url.href, copy).catch(() => {}));
    }
  } catch { /* Cache availability never blocks asset delivery. */ }
  return response;
}

export default {
  async fetch(request, env, ctx) {
    const secureUrl = httpsRedirectFor(request.url);
    if (secureUrl) return new Response(null, { status: httpsRedirectStatus(request.method), headers: { Location: secureUrl, "Cache-Control": "public, max-age=3600" } });
    const pathname = new URL(request.url).pathname;
    if (pathname === "/api/_site/contact") {
      if (request.method === "POST") return storeContactMessage(request, env);
      if (request.method === "GET" || request.method === "HEAD") {
        return Response.redirect(new URL("/contact/", request.url).toString(), 302);
      }
      return jsonResponse({ ok: false, error: "method_not_allowed" }, 405);
    }
    if (pathname === "/api/_site/events") {
      if (request.method === "POST") return storeAnalyticsEvent(request, env);
      if (request.method === "GET" || request.method === "HEAD") {
        return Response.redirect(new URL("/", request.url).toString(), 302);
      }
      return jsonResponse({ ok: false, error: "method_not_allowed" }, 405);
    }
    const response = await retainedStyle(request, await env.ASSETS.fetch(request), env, ctx);
    const headers = new Headers(response.headers);
    const cacheControl = cacheControlFor(new URL(request.url).pathname, response.status);
    if (cacheControl) headers.set("Cache-Control", cacheControl);
    // The assets layer answers a miss (404) with no Content-Type header at
    // all. Paired with the nosniff header this worker always sets, firefox
    // reports any such script/style miss as `blocked due to MIME type ("")
    // mismatch` — which reads like a serving bug and buried a propagation
    // 404 behind a MIME mystery (run_2873ca24-9c0-infra, 2026-08-12). A body
    // without a declared type is served as plain text, so the block message
    // names an honest type and the 404 stays diagnosable as a 404.
    if (!headers.has("Content-Type")) headers.set("Content-Type", "text/plain; charset=utf-8");
    const preview = env.SHIPSITE_ENVIRONMENT === "preview";
    headers.set("Content-Security-Policy", `base-uri 'self'; object-src 'none'; frame-src 'self' https://www.youtube-nocookie.com; frame-ancestors ${preview ? "https://shipsite.ai https://www.shipsite.ai" : "'none'"}; form-action 'self' https://accounts.google.com https://connect.stripe.com`);
    headers.set("Strict-Transport-Security", "max-age=31536000; includeSubDomains; preload");
    headers.set("X-Content-Type-Options", "nosniff");
    if (!preview) headers.set("X-Frame-Options", "DENY");
    else headers.delete("X-Frame-Options");
    headers.set("Referrer-Policy", referrerPolicyFor(request.url));
    headers.set("Permissions-Policy", "camera=(), microphone=(self), geolocation=()");
    if (env.CF_VERSION_METADATA?.id) headers.set("X-Shipsite-Worker-Version", env.CF_VERSION_METADATA.id);
    const enforceScriptSrc = String(env.CSP_SCRIPT_SRC ?? "").toLowerCase() === "enforce";
    if (enforceScriptSrc && (headers.get("Content-Type") ?? "").toLowerCase().includes("text/html")) {
      const manifest = await loadCspManifest(env, request.url);
      // Unknown paths serve the exported 404 page, so its hashes are the
      // right ones for every 404 response regardless of the requested path.
      const routeKey = response.status === 404 ? "/404" : cspRouteKey(new URL(request.url).pathname);
      const hashes = manifest?.routes?.[routeKey];
      if (Array.isArray(hashes)) {
        const hosts = Array.isArray(manifest.hosts) ? manifest.hosts : [];
        const scriptSrc = ["script-src 'self' 'wasm-unsafe-eval' blob:", ...hosts, ...hashes.map((hash) => `'${hash}'`)].join(" ");
        headers.set("Content-Security-Policy", `${headers.get("Content-Security-Policy")}; ${scriptSrc}; worker-src 'self' blob:`);
      } else if (manifest) {
        console.warn(`csp-route-unmapped:${routeKey} — withholding script-src (fail-open)`);
      }
    }
    const status = permanentRedirectStatus(response.status);
    return new Response(response.body, { status, statusText: status === response.status ? response.statusText : "Permanent Redirect", headers });
  },
};
