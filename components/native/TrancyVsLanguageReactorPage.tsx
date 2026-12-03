import type { NativeRouteProps } from "./registry";
import { SiteHeader, SiteFooter } from "../site/SiteChrome";
import { uiStringsFor } from "../../lib/ui-strings";
import type { PageSection } from "../../lib/content";
import { renderInline } from "../../lib/inline";
import { EvidenceFigures } from "./EvidenceFigures";

// Trancy 和 Language Reactor 对比（/trancy-vs-language-reactor/）。与 /tuijian/
// 同一套配方，不新增外观：深墨绿舞台上标题加一句导语，右侧同一张核验照片出血到
// 地带右缘；舞台下是内容契约里的分节、常见问题与页脚。这是纯内容页——不挂工具、
// 不上传、不收银，所以舞台只放标题与导语；行动按钮跟随推荐页的做法，出现在
// 第一节正文之后（读完对比表就去换算器或推荐页）。

// The approved headline and lede render as one text node each (the exact copy
// strings), so the page reads back character for character: no tool card sits
// between sentences here, so the lede is not split.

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

export default function TrancyVsLanguageReactorPage({ route, content, config }: NativeRouteProps) {
  const t = uiStringsFor(config.language);
  const sections = content.sections ?? [];
  const faq = content.faq ?? [];

  return (
    <>
      <SiteHeader config={config} currentPath={route.path} />
      <main id="main" className="rec-page">
        <section className="stage" aria-labelledby="compare-title">
          <div className="wrap" style={{ alignItems: "stretch" }}>
            <div className="stage-copy">
              <h1 id="compare-title">{content.h1}</h1>
              <p className="lede">{renderInline(content.heroText)}</p>
            </div>
            <figure className="media">
              <div className="frame">
                <img
                  src="/images/verify-notebook.jpg"
                  alt="摊开的笔记本上记着逐条核对过的价格"
                  loading="lazy"
                />
              </div>
              <figcaption>
                对比表里的每个格子都先在官方页核对、记下日期，再写进表里。照片：Negative Space via Pexels
              </figcaption>
            </figure>
          </div>
        </section>

        {/* The page's action links sit on the same content edge as every other
            text block of the page: they open the first section, inside its
            .wrap, instead of forming a block of their own on the page edge. */}
        {!sections.length && content.ctas?.length ? (
          <div className="wrap cta-row">{renderCtas(content.ctas)}</div>
        ) : null}

        {sections.map((section, index) => (
          <section
            className="section"
            id={section.id}
            key={section.id}
            aria-labelledby={`${section.id}-title`}
          >
            <div className="wrap">
              <h2 id={`${section.id}-title`}>{section.title}</h2>
              <p className="sec-body">{renderInline(section.body)}</p>
              {index === 0 && content.ctas?.length
                ? <div className="cta-row">{renderCtas(content.ctas)}</div>
                : null}
              <SectionCards section={section} />
              {section.id === "comparison-table" ? (
                <EvidenceFigures
                  ids={["trancy", "languageReactor"]}
                  note="对比表两侧来源页的截图取于 2026-12-03，存于本站、不热链；商标与页面内容归各自权利人所有。"
                />
              ) : null}
            </div>
          </section>
        ))}

        {faq.length ? (
          <section className="section" id="faq" aria-labelledby="faq-title">
            <div className="wrap">
              <h2 id="faq-title">{t.faqHeading}</h2>
              <div className="faq-list">
                {faq.map((entry) => (
                  <div className="faq-item" key={entry.question}>
                    <h3>{entry.question}</h3>
                    <p>{renderInline(entry.answer)}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        ) : null}
      </main>
      <SiteFooter config={config} />
    </>
  );
}
