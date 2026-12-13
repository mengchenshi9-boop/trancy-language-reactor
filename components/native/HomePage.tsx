import QuotaCalculator from "./QuotaCalculator";
import { Inline, SectionBlock, FaqBlock, Closing } from "./PageParts";
import { PageShell } from "./PageShell";
import type { PageProps } from "./PageShell";
import { HeroTool } from "../Layout";
import { uiStringsFor } from "../../lib/ui-strings";

// / — the tool page. The kit's HeroTool puts the h1 alone above the 额度换算器
// and the lede under it, so the first screen is the tool; the sections follow
// in content order; the page ends back at the tool.

export function HomePage({ route, content, config }: PageProps) {
  const strings = uiStringsFor(config.language);
  return (
    <PageShell route={route} content={content} config={config}>
      <div className="ss-edgeband" aria-hidden="true"><i className="o" /><i className="t" /></div>
      <HeroTool
        title={content.h1}
        intro={<p className="ss-lede"><Inline text={content.heroText} /></p>}
      >
        <div id="calculator" className="ss-tool-anchor">
          <QuotaCalculator strings={strings.tool} />
        </div>
        {content.ctas.length ? (
          <div className="ss-hero-ctas">
            {content.ctas.map((cta) => (
              <a key={cta.href} className={cta.primary ? "btn btn-primary" : "btn btn-secondary"} href={cta.href}>{cta.label}</a>
            ))}
          </div>
        ) : null}
      </HeroTool>
      {content.sections.map((section) => (
        <SectionBlock key={section.id} section={section} />
      ))}
      {content.faq?.length ? <FaqBlock faq={content.faq} heading={strings.faqHeading} /> : null}
      <Closing href="#calculator" label={strings.toolClose} text={strings.toolCloseBody} />
    </PageShell>
  );
}
