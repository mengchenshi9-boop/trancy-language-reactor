import QuotaCalculator from "./QuotaCalculator";
import { Inline, SectionBlock, FaqBlock, Closing } from "./PageParts";
import { PageShell } from "./PageShell";
import type { PageProps } from "./PageShell";
import { uiStringsFor } from "../../lib/ui-strings";

// / — the tool page. The hero grid carries the h1 + one lede on the left and
// the 额度换算器 on the right; the sections follow in content order; the page
// ends back at the tool.

export function HomePage({ route, content, config }: PageProps) {
  const strings = uiStringsFor(config.language);
  return (
    <PageShell route={route} content={content} config={config}>
      <div className="ss-edgeband" aria-hidden="true"><i className="o" /><i className="t" /></div>
      <section className="ss-hero">
        <div className="ss-hero-grid">
          <div>
            <h1 className="ss-h1">{content.h1}</h1>
            <p className="ss-lede"><Inline text={content.heroText} /></p>
            {content.ctas.length ? (
              <div className="ss-hero-ctas">
                {content.ctas.map((cta) => (
                  <a key={cta.href} className={cta.primary ? "btn btn-primary" : "btn btn-secondary"} href={cta.href}>{cta.label}</a>
                ))}
              </div>
            ) : null}
          </div>
          <div id="calculator" className="ss-tool-anchor">
            <QuotaCalculator strings={strings.tool} />
          </div>
        </div>
      </section>
      {content.sections.map((section) => (
        <SectionBlock key={section.id} section={section} />
      ))}
      {content.faq?.length ? <FaqBlock faq={content.faq} heading={strings.faqHeading} /> : null}
      <Closing href="#calculator" label={strings.toolClose} text={strings.toolCloseBody} />
    </PageShell>
  );
}
