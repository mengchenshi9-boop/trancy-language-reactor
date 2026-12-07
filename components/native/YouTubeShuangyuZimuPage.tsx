import type { NativeRouteProps } from "./registry";
import { SiteHeader, SiteFooter } from "../site/SiteChrome";
import { uiStringsFor } from "../../lib/ui-strings";
import type { PageSection } from "../../lib/content";
import { renderInline } from "../../lib/inline";

// YouTube 双语字幕教程（/youtube-shuangyu-zimu/）。与 /about/ 同一条安静阅读栏
// （.doc/.col），分节沿用法律页的排版；带 items 的节渲染成 Tuijian/Trancy 页
// 同一套 items-grid 卡片，常见问题沿用 faq-list。纯内容页：无工具、无上传、
// 无价格；价格细节一律指向 /kuozhan/，文案按批准稿原样渲染。

function SectionCards({ section }: { section: PageSection }) {
  const items = section.items ?? [];
  if (!items.length) return null;
  return (
    <div className="items-grid">
      {items.map((item) => (
        <div className="item" key={item.title}>
          <h3>{item.title}</h3>
          <p>{renderInline(item.body)}</p>
        </div>
      ))}
    </div>
  );
}

function renderCtas(ctas: { label: string; href: string; primary?: boolean }[]) {
  return ctas.map((cta) => (
    <a
      key={`${cta.href}-${cta.label}`}
      className={cta.primary ? "btn btn-primary" : "quiet"}
      href={cta.href}
    >
      {cta.label}
    </a>
  ));
}

export default function YouTubeShuangyuZimuPage({ route, content, config }: NativeRouteProps) {
  const t = uiStringsFor(config.language);
  const updated = route.lastModified ?? "2026-12-07";
  const sections = content.sections ?? [];
  const faq = content.faq ?? [];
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
            {sections.map((section) => (
              <section key={section.id} id={section.id}>
                <h2>{section.title}</h2>
                <p>{renderInline(section.body)}</p>
                <SectionCards section={section} />
              </section>
            ))}
            {faq.length ? (
              <section id="faq" aria-labelledby="guide-faq-title">
                <h2 id="guide-faq-title">{t.faqHeading}</h2>
                <div className="faq-list">
                  {faq.map((entry) => (
                    <div className="faq-item" key={entry.question}>
                      <h3>{entry.question}</h3>
                      <p>{renderInline(entry.answer)}</p>
                    </div>
                  ))}
                </div>
              </section>
            ) : null}
            {content.ctas?.length ? (
              <section className="doc-cta" aria-label="看完本页后的去处">
                {renderCtas(content.ctas)}
              </section>
            ) : null}
          </article>
        </div>
      </main>
      <SiteFooter config={config} />
    </>
  );
}
