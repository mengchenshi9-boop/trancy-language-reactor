"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import type { SiteConfig } from "../../lib/site-config";
import { uiStringsFor } from "../../lib/ui-strings";
import EventBeacon from "./EventBeacon";

// The site's shared chrome. The platform ships none of it: this header and
// footer are the site's own, styled from the recipe sheet. The brand mark is
// a small square carrying two subtitle bars — the physical object this whole
// subject is about (a screen and the two lines under the picture). When the
// config carries a logo file the header paints that instead of the drawn mark.

export function BrandMark() {
  return (
    <svg viewBox="0 0 28 28" aria-hidden="true" focusable="false">
      <rect width="28" height="28" rx="6" fill="#0A5F55" />
      <rect x="6" y="8" width="16" height="3.5" rx="1.75" fill="#F3F7F5" />
      <rect x="9" y="14.5" width="10" height="3.5" rx="1.75" fill="#CDE3DD" />
    </svg>
  );
}

function BrandLogo({ src, alt }: { src: string; alt: string }) {
  return (
    <img
      className="brand-logo"
      src={src}
      alt={alt}
      width={28}
      height={28}
      decoding="async"
    />
  );
}

function Brand({ config, alt }: { config: SiteConfig; alt: string }) {
  return config.brandLogo ? <BrandLogo src={config.brandLogo} alt={alt} /> : <BrandMark />;
}

function normalize(path: string): string {
  const trimmed = (path || "/").trim();
  const withoutTrailing = trimmed !== "/" ? trimmed.replace(/\/+$/, "") : "/";
  return withoutTrailing || "/";
}

type HeaderProps = { config: SiteConfig; currentPath?: string };

export function SiteHeader({ config, currentPath }: HeaderProps) {
  const t = uiStringsFor(config.language);
  const pathname = usePathname();
  const here = normalize(pathname ?? currentPath ?? "/");
  // Six header links (one a long Latin label) cannot fit one row on a phone:
  // below 860px the CSS shows a 菜单 toggle and turns the nav into a dropdown.
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <>
      <a className="skip-link" href="#main">{t.skip}</a>
      <header className={"site-header" + (menuOpen ? " menu-open" : "")}>
        <div className="wrap">
          <a className="brand" href="/">
            <Brand config={config} alt="" />
            <span>{t.brandName}</span>
          </a>
          <button
            type="button"
            className="nav-toggle"
            aria-expanded={menuOpen}
            aria-controls="site-nav"
            onClick={() => setMenuOpen((open) => !open)}
          >
            {t.menuLabel}
          </button>
          <nav className="nav" id="site-nav" aria-label={t.navLabel}>
            {config.nav.map((item) => (
              <a key={item.href} href={item.href} aria-current={normalize(item.href) === here ? "page" : undefined}>
                {item.label}
              </a>
            ))}
          </nav>
        </div>
      </header>
      <EventBeacon />
    </>
  );
}

type FooterProps = { config: SiteConfig };

export function SiteFooter({ config }: FooterProps) {
  const t = uiStringsFor(config.language);
  const groups = config.footerGroups ?? [];
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="footer-top">
          <div className="footer-brand">
            <Brand config={config} alt={t.brandAlt} />
            <span>{t.brandShort}</span>
          </div>
          <nav className="footer-groups" aria-label={t.footerNavLabel}>
            {groups.map((group) => (
              <div className="footer-group" key={group.title}>
                <h3>{group.title}</h3>
                <ul>
                  {group.links.map((link) => (
                    <li key={link.label}>
                      <a href={link.href}>{link.label}</a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>
        {config.footerNote ? <p className="smallprint">{config.footerNote}</p> : null}
      </div>
    </footer>
  );
}
