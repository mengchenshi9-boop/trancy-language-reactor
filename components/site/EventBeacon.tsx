"use client";

// The site's own event pipeline: every visit, tool start, completion and
// export lands one row in the Worker's D1 events table (POST /api/_site/events,
// the Worker keeps it). Owner request orq_r1d1huua1q: analytics that never
// recorded a single event is broken analytics — so client code reports here,
// fire-and-forget, and never blocks the visitor.

type EventProps = Record<string, unknown>;

const ENDPOINT = "/api/_site/events";

let queue: { name: string; props: EventProps; path: string; ts: number }[] = [];
let timer: ReturnType<typeof setTimeout> | null = null;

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

function scheduleFlush() {
  if (timer != null) return;
  timer = setTimeout(() => {
    timer = null;
    flushWith((payload) => {
      fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: payload,
        keepalive: true,
        credentials: "same-origin",
      }).catch(() => {
        /* a lost event is never the visitor's problem */
      });
    });
  }, 400);
  if (typeof timer === "object" && timer && "unref" in timer) (timer as { unref: () => void }).unref?.();
}

function currentPath(): string {
  try {
    return window.location.pathname;
  } catch {
    return "";
  }
}

function enqueue(name: string, props?: EventProps) {
  if (typeof window === "undefined") return;
  queue.push({ name, props: props ?? {}, path: currentPath(), ts: Date.now() });
  scheduleFlush();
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

// A page that unloads mid-wait still delivers its queued events.
if (typeof window !== "undefined") {
  window.addEventListener("pagehide", () => {
    flushWith((payload) => {
      try {
        return navigator.sendBeacon(ENDPOINT, new Blob([payload], { type: "application/json" }));
      } catch {
        return false;
      }
    });
  });
}
