import type { NativeRouteProps } from "./registry";
import { SiteHeader, SiteFooter } from "../site/SiteChrome";
import QuotaCalculator from "./QuotaCalculator";
import { uiStringsFor } from "../../lib/ui-strings";
import type { PageSection } from "../../lib/content";
import { renderInline } from "../../lib/inline";
import { EvidenceFigures } from "./EvidenceFigures";

// 插件推荐（/tuijian/）。同一套配方，不新增外观：深墨绿舞台上排标题两行
// （主行 + 字幕式副行）、一句导语、额度换算器白卡，右侧核验照片出血到地带右缘；
// 舞台下是内容契约里的分节、常见问题与页脚。工具就是首页那台换算器，
// 本页不运行任何新东西。

// The approved headline renders as one text node (the exact copy string), so
// the page's h1 reads back character for character; the approved lede renders
// in two moves so the first screen keeps one short sentence above the tool, and
// the approved text continues below the card, intact and in order (same split
// as the home page).
function splitLede(text: string): [string, string] {
  const cut = text.indexOf("。");
  if (cut === -1) return [text, ""];
  return [text.slice(0, cut + 1), text.slice(cut + 1).trim()];
}

// The approved headline is one string; nothing is inserted or split.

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

export default function TuijianPage({ route, content, config }: NativeRouteProps) {
  const t = uiStringsFor(config.language);
  const sections = content.sections ?? [];
  const faq = content.faq ?? [];
  const [ledeLead, ledeRest] = splitLede(content.heroText ?? "");

  return (
    <>
      <SiteHeader config={config} currentPath={route.path} />
      <main id="main" className="rec-page">
        <section className="stage" aria-labelledby="tuijian-title">
          <div className="wrap" style={{ alignItems: "stretch" }}>
            <div className="stage-copy">
              <h1 id="tuijian-title">{content.h1}</h1>
              <p className="lede">{ledeLead}</p>
              <div className="tool-card" id="tool">
                <QuotaCalculator strings={t.tool} />
              </div>
              {ledeRest ? <p className="lede lede-more">{ledeRest}</p> : null}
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
                每个价格和额度都先在官方页核对、记下日期，再写进表里。照片：Negative Space via Pexels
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
              {section.id === "verified-candidates" ? (
                <EvidenceFigures
                  ids={["trancy", "languageReactor", "readFrog", "linglass", "immersive"]}
                  note="以上候选的官方页截图取于 2026-12-03，存于本站、不热链；商标与页面内容归各自权利人所有。"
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
