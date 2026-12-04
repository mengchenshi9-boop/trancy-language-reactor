"use client";

// The owner's measurement tags, from lib/site-config.json's analyticsTags key.
// Rendered on the production build only; the preview never loads them.
//
// The component renders nothing: a useEffect appends each vendor's script to
// document.head with document.createElement, so no <script> element ever
// appears in authored JSX. Every id comes from the config, never from code or
// the environment, so an id change needs no code change.

import { useEffect } from "react";
import { isPreviewDeployment, siteConfig } from "@/lib/site-config";

export default function AnalyticsTags() {
  useEffect(() => {
    if (isPreviewDeployment()) return;
    const tags = siteConfig.analyticsTags;
    if (!tags) return;

    const addScript = (src: string, attrs: Record<string, string> = {}) => {
      const script = document.createElement("script");
      script.src = src;
      script.async = true;
      for (const [key, value] of Object.entries(attrs)) {
        script.setAttribute(key, value);
      }
      document.head.appendChild(script);
    };

    // Google Analytics 4 (gtag.js)
    if (tags.ga4) {
      const w = window as unknown as {
        dataLayer?: unknown[];
        gtag?: (...args: unknown[]) => void;
      };
      w.dataLayer = w.dataLayer || [];
      w.gtag = function gtag(...args: unknown[]) {
        w.dataLayer!.push(args);
      };
      w.gtag("js", new Date());
      w.gtag("config", tags.ga4);
      addScript(`https://www.googletagmanager.com/gtag/js?id=${tags.ga4}`);
    }

    // Microsoft Clarity
    if (tags.clarity) {
      const w = window as unknown as {
        clarity?: ((...args: unknown[]) => void) & { q?: unknown[] };
      };
      w.clarity =
        w.clarity ||
        function clarity(...args: unknown[]) {
          (w.clarity!.q = w.clarity!.q || []).push(args);
        };
      addScript(`https://www.clarity.ms/tag/${tags.clarity}`);
    }

    // Google Tag Manager
    if (tags.gtm) {
      const w = window as unknown as { dataLayer?: Record<string, unknown>[] };
      w.dataLayer = w.dataLayer || [];
      w.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
      addScript(`https://www.googletagmanager.com/gtm.js?id=${tags.gtm}`);
    }

    // Cloudflare Web Analytics
    if (tags.cloudflare) {
      addScript("https://static.cloudflareinsights.com/beacon.min.js", {
        "data-cf-beacon": JSON.stringify({ token: tags.cloudflare }),
      });
    }

    // Plausible
    if (tags.plausible?.src) {
      const attrs: Record<string, string> = {};
      if (tags.plausible.domain) {
        attrs["data-domain"] = tags.plausible.domain;
      }
      addScript(tags.plausible.src, attrs);
    }
  }, []);

  return null;
}
