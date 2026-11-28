import type { NativeRouteProps } from "./registry";
import { SiteHeader, SiteFooter } from "../site/SiteChrome";
import { renderInline } from "../../lib/inline";

// 服务条款 — the terms document: its own page, same reading treatment as the
// privacy policy (a legal document's kind), its own copy and section order.

export default function TermsPage({ route, content, config }: NativeRouteProps) {
  const updated = route.lastModified ?? "2026-11-28";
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
