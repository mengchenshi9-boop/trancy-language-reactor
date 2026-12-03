import type { NativeRouteProps } from "./registry";
import { SiteHeader, SiteFooter } from "../site/SiteChrome";
import { renderInline } from "../../lib/inline";

// 数据核验方法 — the rules behind every cell of the comparison table:
// sources, dating, re-check cadence, the 以官网为准 rule, corrections.
// Same quiet reading column; copy carries links, so renderInline everywhere.

export default function MethodologyPage({ route, content, config }: NativeRouteProps) {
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
