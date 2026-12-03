import type { NativeRouteProps } from "./registry";
import { SiteHeader, SiteFooter } from "../site/SiteChrome";
import { renderInline } from "../../lib/inline";

// 核验更新日志 — dated log entries, newest first, each entry one section
// with a left rule so the page reads as a changelog, not an essay. Sections
// whose id starts with "u-" are dated entries; the rest are plain notes.

export default function UpdatesPage({ route, content, config }: NativeRouteProps) {
  const updated = route.lastModified ?? "2026-12-03";
  return (
    <>
      <SiteHeader config={config} currentPath={route.path} />
      <main id="main" className="doc">
        <div className="wrap">
          <article className="col">
            <h1>{content.h1}</h1>
            <p className="updated">
              最后更新：<time dateTime={updated}>{updated}</time>
            </p>
            <p className="doc-lede">{renderInline(content.heroText)}</p>
            {(content.sections ?? []).map((section) => (
              <section
                key={section.id}
                id={section.id}
                className={section.id.startsWith("u-") ? "log-entry" : undefined}
              >
                <h2>{section.title}</h2>
                <p>{renderInline(section.body)}</p>
              </section>
            ))}
          </article>
        </div>
      </main>
      <SiteFooter config={config} />
    </>
  );
}
