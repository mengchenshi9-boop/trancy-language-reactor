import type { NativeRouteProps } from "./registry";
import { SiteHeader, SiteFooter } from "../site/SiteChrome";
import { renderInline } from "../../lib/inline";

// 双语字幕扩展档案库 — one archive card per verified extension (member
// price, free-quota highlights, platform support, verification date and
// source link), the three unverified names kept as a list with no numbers.
// The five cards' numbers are the comparison table's numbers; this page only
// restates them with their own meta stamp.

export default function KuozhanPage({ route, content, config }: NativeRouteProps) {
  const sections = content.sections ?? [];
  const gridTitle = (content as { gridTitle?: string }).gridTitle;
  const ctaNote = (content as { ctaNote?: string }).ctaNote;
  const cards = sections.filter((section) => section.meta);
  const pending = sections.find((section) => !section.meta);
  const items = pending?.items ?? [];
  return (
    <>
      <SiteHeader config={config} currentPath={route.path} />
      <main id="main" className="doc">
        <div className="wrap">
          <article className="col">
            <h1>{content.h1}</h1>
            <p className="doc-lede">{renderInline(content.heroText)}</p>
            <section className="archive-grid" aria-label="五款已核验扩展的档案卡">
              {gridTitle ? <h2 className="grid-title">{gridTitle}</h2> : null}
              {cards.map((section) => (
                <section key={section.id} id={section.id} className="archive-card">
                  <h2>{section.title}</h2>
                  <p className="archive-meta">{section.meta}</p>
                  <p>{renderInline(section.body)}</p>
                </section>
              ))}
            </section>
            {pending ? (
              <section id={pending.id} className="pending-list">
                <h2>{pending.title}</h2>
                <p>{renderInline(pending.body)}</p>
                {items.length ? (
                  <ul className="pending-items">
                    {items.map((item) => (
                      <li key={item.title}>
                        <strong>{item.title}</strong>：{renderInline(item.body)}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </section>
            ) : null}
            {content.ctas?.length ? (
              <section className="doc-cta" aria-label="看完本页后的去处">
                {ctaNote ? <p className="cta-note">{renderInline(ctaNote)}</p> : null}
                {content.ctas.map((cta) => (
                  <a
                    key={`${cta.href}-${cta.label}`}
                    className={cta.primary ? "btn btn-primary" : "quiet"}
                    href={cta.href}
                  >
                    {cta.label}
                  </a>
                ))}
              </section>
            ) : null}
          </article>
        </div>
      </main>
      <SiteFooter config={config} />
    </>
  );
}
