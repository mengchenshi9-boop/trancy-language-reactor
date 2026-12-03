import type { NativeRouteProps } from "./registry";
import { SiteHeader, SiteFooter } from "../site/SiteChrome";
import { renderInline } from "../../lib/inline";

// 关于本站 — a disclosure page in the same quiet reading column as the
// legal pages: who runs the site, how money is (not) involved, the
// disclosure as it stands today. Copy carries [label](href) links, so every
// prose string renders through renderInline.

export default function AboutPage({ route, content, config }: NativeRouteProps) {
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
              <section key={section.id} id={section.id}>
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
