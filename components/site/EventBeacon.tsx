"use client";

// The site's own event pipeline: every visit, tool start, completion and
// export lands one row in the Worker's D1 events table (POST /api/_site/events,
// the Worker keeps it). Owner request orq_r1d1huua1q: analytics that never
// recorded a single event is broken analytics — so client code reports here,
// fire-and-forget, and never blocks the visitor.

type EventProps = Record<string, unknown>;

const ENDPOINT = "/api/_site/events";

let queue: { name: string; props: EventProps; path: string; ts: number }[] = [];
let unloading = false;

function fetchSend(payload: string): boolean {
  try {
    fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: payload,
      keepalive: true,
      credentials: "same-origin",
    }).catch(() => {
      /* a lost event is never the visitor's problem */
    });
    return true;
  } catch {
    return false;
  }
}

function beaconSend(payload: string): boolean {
  try {
    return navigator.sendBeacon(ENDPOINT, new Blob([payload], { type: "application/json" }));
  } catch {
    return false;
  }
}

function flushWith(send: (payload: string) => boolean | void) {
  if (!queue.length) return;
  const batch = queue;
  queue = [];
  // One POST per event, single-object shape: the route stores one row per
  // { name, ... } body, and the measurement kit's own-report dedupe
  // (lib/shipsite-events.ts noteOwnReport) parses the same body — a
  // { events: [...] } batch lands as one unnamed row (the live bug: 176 ""
  // rows) and hides the site's reports from the kit, so every step the kit
  // also sees (a[download] exports) would count twice.
  for (let i = 0; i < batch.length; i += 1) {
    let sent: boolean | void;
    try {
      sent = send(JSON.stringify(batch[i]));
    } catch {
      queue = batch.slice(i).concat(queue);
      return;
    }
    if (sent === false) {
      queue = batch.slice(i + 1).concat(queue);
      return;
    }
  }
}

function currentPath(): string {
  try {
    return window.location.pathname;
  } catch {
    return "";
  }
}

// Every event goes out the moment it happens — a page the visitor closes
// right after (a download click, a tab shut at the result) must not wait on
// a debounce timer that never fires. During unload a keepalive fetch can be
// dropped, so the same body goes by sendBeacon instead.
function enqueue(name: string, props?: EventProps, path?: string) {
  if (typeof window === "undefined") return;
  const event = { name, props: props ?? {}, path: path ?? currentPath(), ts: Date.now() };
  if (unloading) {
    queue = queue.concat([event]);
    flushWith(beaconSend);
  } else {
    fetchSend(JSON.stringify(event));
  }
}

/** Report one site event: a visit, a tool stage, a download, an error. */
export function trackEvent(name: string, props?: EventProps) {
  enqueue(name, props);
}

/** Report an event at most once per browser session (per key). */
export function trackEventOnce(key: string, name: string, props?: EventProps) {
  if (typeof window === "undefined") return;
  const storageKey = `evt:${key}`;
  try {
    if (window.sessionStorage.getItem(storageKey)) return;
    window.sessionStorage.setItem(storageKey, "1");
  } catch {
    /* private mode: still send once per page view */
  }
  enqueue(name, props);
}

// A page that unloads mid-wait still delivers its queued events. The
// capture listener runs before any component's own pagehide handler, so a
// "leave" job enqueued during unload still goes by beacon.
if (typeof window !== "undefined") {
  window.addEventListener(
    "pagehide",
    () => {
      unloading = true;
      flushWith(beaconSend);
    },
    true,
  );
}

// The visit itself, reported by the site's own pipeline: a page_view whose
// props carry entrance: true on the first view of the tab (an external or
// direct arrival that is not a reload), like the measurement kit's pageView
// does — but unmarked, so it counts as a real visit. Sent at the moment the
// view happens, inside the kit's own-report window, so the kit drops its
// duplicate and a visit is never counted twice.
let pageViews = 0;

export function reportPageView(pathname?: string) {
  if (typeof window === "undefined") return;
  pageViews += 1;
  const props: EventProps = {};
  let host = "";
  try {
    host = window.document?.referrer ? new URL(window.document.referrer).hostname : "";
  } catch {
    host = "";
  }
  let navType = "";
  try {
    navType = (window.performance?.getEntriesByType?.("navigation")?.[0] as { type?: string } | undefined)?.type ?? "";
  } catch {
    navType = "";
  }
  if (pageViews === 1 && host !== window.location.hostname && navType !== "reload") {
    props.entrance = true;
    if (host) props.referrer = host;
    const utm = new URLSearchParams(window.location.search).get("utm_source");
    if (utm && /^[A-Za-z0-9][A-Za-z0-9._-]{0,79}$/.test(utm)) props.utm_source = utm.toLowerCase();
  }
  enqueue("page_view", props, pathname);
}
