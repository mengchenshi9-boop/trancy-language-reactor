"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import type { SiteConfig } from "../../lib/site-config";
import type { SiteStrings } from "../../lib/ui-strings";
import { systemStyles } from "../native/system-styles";

// The site's chrome: header (brand mark, nav, phone menu) and footer
// (config.footerGroups + smallprint). Every published route is reachable
// from the header or the footer.

function isCurrent(href: string, path: string): boolean {
  const a = href.replace(/\/$/, "") || "/";
  const b = path.replace(/\/$/, "") || "/";
  return a === b;
}

export function SiteHeader({ config, strings: t, currentPath }: { config: SiteConfig; strings: SiteStrings; currentPath?: string }) {
  const [open, setOpen] = useState(false);
  const routePath = usePathname() ?? currentPath ?? "/";
  const groupItems = (config.navGroups ?? []).flatMap((group) => group.items);
  return (
    <header className="ss-header">
      <a className="skip-link" href="#main">{t.skip}</a>
      <div className="ss-container ss-header-row">
        <a className="ss-brand" href="/" aria-label={t.brandName}>
          {config.brandLogo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={config.brandLogo} alt={t.brandAlt} width={26} height={26} />
          ) : (
            <span className="ss-mark" aria-hidden="true"><i className="o" /><i className="t" /></span>
          )}
          <span>{t.brandShort}</span>
        </a>
        <nav className="ss-nav" aria-label={t.navLabel}>
          {config.nav.map((item) => (
            <a key={item.href} href={item.href} aria-current={isCurrent(item.href, routePath) ? "page" : undefined}>{item.label}</a>
          ))}
          {groupItems.map((item) => (
            <a key={item.href} href={item.href} aria-current={isCurrent(item.href, routePath) ? "page" : undefined}>{item.label}</a>
          ))}
        </nav>
        <button type="button" className="ss-menu-btn" aria-expanded={open} aria-controls="ss-mobile-nav" onClick={() => setOpen(!open)}>
          {t.menuLabel}
        </button>
      </div>
      <nav id="ss-mobile-nav" className={open ? "ss-mobile-nav open" : "ss-mobile-nav"} aria-label={t.navLabel}>
        {[...config.nav, ...groupItems].map((item) => (
          <a key={item.href} href={item.href} aria-current={isCurrent(item.href, routePath) ? "page" : undefined} onClick={() => setOpen(false)}>{item.label}</a>
        ))}
      </nav>
    </header>
  );
}

export function SiteFooter({ config, strings: t, routePath }: { config: SiteConfig; strings: SiteStrings; routePath: string }) {
  const year = new Date().getFullYear();
  return (
    <footer className="ss-footer">
      <div className="ss-container">
        <div className="ss-footer-grid">
          {(config.footerGroups ?? []).map((group) => (
            <div key={group.title}>
              <h3>{group.title}</h3>
              <ul>
                {group.links.map((item) => (
                  <li key={item.href}>
                    <a href={item.href} aria-current={isCurrent(item.href, routePath) ? "page" : undefined}>{item.label}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="ss-footer-small">
          <span className="ss-footer-brand">
            <span className="ss-mark" aria-hidden="true"><i className="o" /><i className="t" /></span>
            {t.brandName}
          </span>
          <p>{config.footerNote ?? ""}</p>
          <p>© {year} {t.brandName}</p>
        </div>
      </div>
    </footer>
  );
}
