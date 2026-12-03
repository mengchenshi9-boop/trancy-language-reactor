"use client";

import { useEffect } from "react";
import { siteConfig } from "@/lib/site-config";

/**
 * The site's measurement tags, loaded on the production build only.
 *
 * Renders nothing. On mount — production build only, never a preview — it
 * reads `siteConfig.analyticsTags` and appends one script per configured
 * vendor to <head>: GA4 (gtag.js), Clarity, Cloudflare Web Analytics and
 * Plausible, each only when its key is present. Each vendor's bootstrap is
 * ordinary code in this effect, never inline script text (admission
 * contract: authored JSX carries no <script> element).
 *
 * Every URL named here is a sanctioned measurement endpoint: GA4
 * https://www.googletagmanager.com/gtag/js, Clarity
 * https://www.clarity.ms/tag/, Cloudflare
 * https://static.cloudflareinsights.com/beacon.min.js, and Plausible's src
 * read from this same config (never written). The production CSP's host
 * allowlist (scripts/csp-script-hosts.mjs) sanctions these hosts; ids are
 * read from lib/site-config.json so an id change needs no code edit.
 */

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    clarity?: ((...args: unknown[]) => void) & { q?: unknown[] };
  }
}

const GA4_SRC = "https://www.googletagmanager.com/gtag/js";
const CLARITY_SRC = "https://www.clarity.ms/tag/";
const CLOUDFLARE_BEACON_SRC = "https://static.cloudflareinsights.com/beacon.min.js";

function appendScript(src: string, attributes: Record<string, string>): void {
  const script = document.createElement("script");
  script.src = src;
  script.async = true;
  for (const [name, value] of Object.entries(attributes)) {
    script.setAttribute(name, value);
  }
  document.head.appendChild(script);
}

function tagValue(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

export default function AnalyticsTags() {
  useEffect(() => {
    // NEXT_PUBLIC_BUILD_ENV is inlined at build time: "production" only in
    // the production build, so a preview build returns before touching the
    // document and never loads measurement.
    if (process.env.NEXT_PUBLIC_BUILD_ENV !== "production") return;
    const tags = siteConfig.analyticsTags;
    if (!tags) return;
    if (document.documentElement.dataset.analyticsTagsLoaded === "1") return;
    document.documentElement.dataset.analyticsTagsLoaded = "1";

    // Google Analytics 4: gtag.js, with the bootstrap as ordinary code.
    const ga4 = tagValue(tags.ga4);
    if (ga4) {
      window.dataLayer = window.dataLayer || [];
      window.gtag = function gtag() {
        if (window.dataLayer) window.dataLayer.push(arguments);
      };
      window.gtag("js", new Date());
      window.gtag("config", ga4);
      appendScript(`${GA4_SRC}?id=${ga4}`, {});
    }

    // Microsoft Clarity: its queue shim as ordinary code, then its tag.
    const clarity = tagValue(tags.clarity);
    if (clarity) {
      if (!window.clarity) {
        window.clarity = function clarity() {
          const shim = window.clarity;
          if (shim) {
            shim.q = shim.q || [];
            shim.q.push(arguments);
          }
        };
      }
      appendScript(`${CLARITY_SRC}${clarity}`, {});
    }

    // Cloudflare Web Analytics: the beacon with its token attribute.
    const cloudflare = tagValue(tags.cloudflare);
    if (cloudflare) {
      appendScript(CLOUDFLARE_BEACON_SRC, {
        "data-cf-beacon": JSON.stringify({ token: cloudflare }),
      });
    }

    // Plausible: both its src and its domain come from the config.
    const plausible = tags.plausible;
    const plausibleSrc = tagValue(plausible?.src);
    if (plausibleSrc) {
      const attributes: Record<string, string> = {};
      const domain = tagValue(plausible?.domain);
      if (domain) attributes["data-domain"] = domain;
      appendScript(plausibleSrc, attributes);
    }
  }, []);

  return null;
}
