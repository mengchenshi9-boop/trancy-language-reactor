import type { NativeRouteProps } from "./registry";
import { SiteHeader, SiteFooter } from "../site/SiteChrome";
import ContactForm from "../site/ContactForm";
import { uiStringsFor } from "../../lib/ui-strings";
import { renderInline } from "../../lib/inline";

// 联系与数据更正 — the form is where the eye lands (top of the left column,
// inside one bounded white card); the approved guidance sections sit beside
// it in their copy order, and the page ends on the site's own job (the home
// table and calculator), not on the form. The Worker stores the message; the
// status line inside the form says whether it was kept.
export default function ContactPage({ route, content, config }: NativeRouteProps) {
  const t = uiStringsFor(config.language);
  return (
    <>
      <SiteHeader config={config} currentPath={route.path} />
      <main id="main" className="doc">
        <div className="wrap">
          <article>
            <h1>{content.h1}</h1>
            <div className="contact-grid">
              <div className="contact-card">
                <h2>{t.contact.formHeading}</h2>
                <ContactForm strings={t.contact} />
              </div>
              <div className="contact-aside">
                {content.sections.map((section) => (
                  <section key={section.id} id={section.id}>
                    <h2>{section.title}</h2>
                    <p>{renderInline(section.body)}</p>
                    {(section.items ?? []).map((item) => (
                      <div className="aside-item" key={item.title}>
                        <h3>{item.title}</h3>
                        <p>{renderInline(item.body)}</p>
                      </div>
                    ))}
                  </section>
                ))}
              </div>
            </div>
            <section className="contact-close" id="from-here">
              <h2>从这里继续</h2>
              <p>
                选型这件事不用等来信：五款扩展的对比表和额度换算器都在<a href="/">首页</a>
                ，每个数字怎么核验也在那里写明。
              </p>
            </section>
          </article>
        </div>
      </main>
      <SiteFooter config={config} />
    </>
  );
}
