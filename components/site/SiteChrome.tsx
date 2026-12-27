"use client";

import { usePathname } from "next/navigation";
import { Brand, Header } from "../Layout";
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
  const routePath = usePathname() ?? currentPath ?? "/";
  const groupItems = (config.navGroups ?? []).flatMap((group) => group.items);
  const links = [...config.nav, ...groupItems].map((item) => (
    <a key={item.href} href={item.href} aria-current={isCurrent(item.href, routePath) ? "page" : undefined}>
      {item.label}
    </a>
  ));
  return (
    <>
      <a className="skip-link" href="#main">{t.skip}</a>
      {/* The kit's Header: it folds the links into one drawer menu as the row narrows, so the brand keeps its size. */}
      <Header brand={<Brand name={t.brandShort} logo={config.brandLogo} />} links={links} menuLabel={t.menuLabel} />
    </>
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
