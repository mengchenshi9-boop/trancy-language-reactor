import type { NativeRouteProps } from "./registry";
import { SiteHeader, SiteFooter } from "../site/SiteChrome";
import { uiStringsFor } from "../../lib/ui-strings";
import type { PageSection } from "../../lib/content";
import { renderInline } from "../../lib/inline";

// Trancy 与 Language Reactor 对比（/trancy-vs-language-reactor/）。与 /tuijian/
// 同一套配方，不新增外观：深墨绿舞台上排标题与一句导语，右侧核验照片出血到
// 地带右缘；舞台下是内容契约里的分节、常见问题与页脚。本页是内容页——没有
// 工具，不起任何新东西，只把两款逐格比清楚并给出核对来源。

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

export default function TrancyVsLanguageReactorPage({
  route,
  content,
  config,
}: NativeRouteProps) {
  const t = uiStringsFor(config.language);
  const sections = content.sections ?? [];
  const faq = content.faq ?? [];
  const hero = content.heroText ?? "";

  return (
    <>
      <SiteHeader config={config} currentPath={route.path} />
      <main id="main" className="rec-page">
        <section className="stage" aria-labelledby="compare-title">
          <div className="wrap" style={{ alignItems: "stretch" }}>
            <div className="stage-copy">
              <h1 id="compare-title">{content.h1}</h1>
              {hero ? <p className="lede">{hero}</p> : null}
            </div>
            <figure className="media">
              <div className="frame">
                <img
                  src="/images/commute-phone.jpg"
                  alt="手机上正在播放带字幕的视频"
                  loading="lazy"
                />
              </div>
              <figcaption>
                两款都是靠字幕学外语的工具，差别在覆盖哪些平台、每月送多少 AI 额度。照片：GURYAN via Pexels
              </figcaption>
            </figure>
          </div>
        </section>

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
              {index === 0 && content.ctas?.length ? (
                <div className="cta-row">{renderCtas(content.ctas)}</div>
              ) : null}
              <SectionCards section={section} />
              {section.id === "price-quota" ? (
                <p className="smallprint">
                  官方来源：
                  <a href="https://www.trancy.org/pricing" target="_blank" rel="noopener noreferrer">
                    Trancy 定价页
                  </a>
                  、
                  <a
                    href="https://chromewebstore.google.com/detail/language-reactor/hoombieeljmmljlkjmnheibnpciblicm"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Language Reactor 商店页
                  </a>
                  ，两格核验日期均为 2026-11-28；单格数字与核验记录见首页对比表。
                </p>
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
