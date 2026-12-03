"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

// The site's own event reporting: every visit, tool start, finished result and
// download lands in the Worker's shipsite_events table through
// POST /api/_site/events. It runs from inside a React component (no <script>
// injection), sends with sendBeacon first so a click that navigates away still
// reports, falls back to a keepalive fetch, and never throws or logs at the
// visitor.

const ENDPOINT = "/api/_site/events";
const ENTRANCE_KEY = "shipsite:page-entrance";

export type SiteEventName = "page_view" | "task_start" | "task_complete" | "export" | "task_error" | "tool_job";

function deliver(name: SiteEventName, props: Record<string, unknown>) {
  if (typeof window === "undefined") return;
  const path = `${window.location.pathname}${window.location.search}`;
  let body: string;
  try {
    body = JSON.stringify({ name, path, ...props });
  } catch {
    return;
  }
  if (body.length > 1900) return;
  try {
    if (typeof navigator.sendBeacon === "function") {
      const blob = new Blob([body], { type: "application/json" });
      if (navigator.sendBeacon(ENDPOINT, blob)) return;
    }
  } catch {
    /* fall through to fetch */
  }
  try {
    void fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
      keepalive: true,
      mode: "same-origin",
    }).catch(() => {});
  } catch {
    /* reporting never interrupts the visitor */
  }
}

/** Report one event for this page view. */
export function trackEvent(name: SiteEventName, props: Record<string, unknown> = {}) {
  deliver(name, props);
}

/** Report an event at most once per browser tab session. */
export function trackEventOnce(key: string, name: SiteEventName, props: Record<string, unknown> = {}) {
  if (typeof window === "undefined") return;
  const marker = `shipsite:once:${key}`;
  try {
    if (window.sessionStorage.getItem(marker)) return;
    window.sessionStorage.setItem(marker, "1");
  } catch {
    /* private mode: report it rather than never */
  }
  deliver(name, props);
}

export default function EventBeacon() {
  const pathname = usePathname();

  useEffect(() => {
    if (typeof window === "undefined") return;
    const page = pathname || "/";
    let entrance = true;
    try {
      if (window.sessionStorage.getItem(ENTRANCE_KEY)) {
        entrance = false;
      } else {
        window.sessionStorage.setItem(ENTRANCE_KEY, "1");
      }
    } catch {
      entrance = true;
    }
    deliver("page_view", { page, entrance });
  }, [pathname]);

  return null;
}
