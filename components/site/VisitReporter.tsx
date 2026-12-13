"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { reportPageView } from "./EventBeacon";

// The site's own visit report: one unmarked page_view per view, with
// entrance: true on the tab's first view (EventBeacon decides). The
// measurement kit's page_view is dropped in automated browsers, so without
// this the site's own event record holds no visit; the kit's own-report
// dedupe (lib/shipsite-events.ts) sees this row and keeps its own duplicate
// out, so a visit is still counted once.
export function VisitReporter() {
  const pathname = usePathname();
  useEffect(() => {
    reportPageView(pathname);
  }, [pathname]);
  return null;
}
