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
  const payload = JSON.stringify({ events: batch });
  try {
    const sent = send(payload);
    if (sent === false) queue = batch.concat(queue);
  } catch {
    queue = batch.concat(queue);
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
