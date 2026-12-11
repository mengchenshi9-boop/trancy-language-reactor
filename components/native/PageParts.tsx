import type { ReactNode } from "react";
import type { PageContent, PageSection, PageTable } from "../../lib/content";

// Shared page parts. Sections always render from content.sections in the
// array's order (map, never placement by id), each with its id as the
// in-page anchor target. Inline bodies carry markdown links only.

/** [label](href) inline links inside an approved body. */
export function Inline({ text }: { text: string }) {
  const parts: ReactNode[] = [];
  const re = /\[([^\]]+)\]\(([^)\s]+)\)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let key = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) parts.push(text.slice(last, m.index));
    parts.push(<a key={key++} href={m[2]}>{m[1]}</a>);
    last = m.index + m[0].length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return <>{parts}</>;
}

const STATUS_LABEL: Record<string, string> = {
  working: "已核验",
  unconfirmed: "本轮未核到",
  expired: "已过期",
};

export function DataTable({ table, dateFooter = true }: { table: PageTable; dateFooter?: boolean }) {
  return (
    <>
      <div className="ss-tablewrap">
        <table className="ss-table">
          {table.caption ? <caption>{table.caption}</caption> : null}
          <thead>
            <tr>
              {table.columns.map((col) => <th key={col} scope="col">{col}</th>)}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row, i) => (
              <tr key={i}>
                {row.cells.map((cell, j) => {
                  const isDate = table.columns[j]?.includes("日期") || table.columns[j]?.includes("核验");
                  return <td key={j}>{isDate && /^\d{4}-\d{2}-\d{2}$/.test(cell) ? <time dateTime={cell}>{cell}</time> : cell}</td>;
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {table.lastCheckedAt && dateFooter ? (
        <p className="ss-small ss-secgap">
          本表数据核验于 <time dateTime={table.lastCheckedAt}>{table.lastCheckedAt}</time>。
        </p>
      ) : null}
    </>
  );
}

export function SectionBlock({ section, seenDates }: { section: PageSection; seenDates?: Set<string> }) {
  // Prose runs (heading, body, meta, items, steps) are grouped into .ss-measure
  // columns centred in the container; wide blocks (table, cards, figure) keep
  // the full content width. Child order follows the content file exactly.
  const blocks: ReactNode[] = [];
  let prose: ReactNode[] = [];
  const flush = () => {
    if (prose.length) {
      blocks.push(<div className="ss-measure" key={`m${blocks.length}`}>{prose}</div>);
      prose = [];
    }
  };
  prose.push(<h2 className="ss-h2" key="h2">{section.title}</h2>);
  if (section.body) prose.push(<p className="ss-body" key="body"><Inline text={section.body} /></p>);
  if (section.meta) prose.push(<p className="ss-small" key="meta">{section.meta}</p>);
  if (section.table) {
    flush();
    const t = section.table;
    // The verification-date footer states the check round once per page:
    // when several tables share one lastCheckedAt, only the first renders it.
    const showFooter = !t.lastCheckedAt ? false : seenDates ? !seenDates.has(t.lastCheckedAt) : true;
    if (t.lastCheckedAt) seenDates?.add(t.lastCheckedAt);
    blocks.push(<div className="ss-secgap" key="table"><DataTable table={t} dateFooter={showFooter} /></div>);
  }
  if (section.directory?.length) {
    flush();
    blocks.push(
      <div className="ss-cards" key="dir">
        {section.directory.map((entry) => (
          <article key={entry.name} className="ss-card">
            <h3 className="ss-h3">{entry.name}</h3>
            <p>{entry.blurb}</p>
            <span className="ss-small">{entry.platforms} · {entry.pricing}</span>
            <span className="chip chip-pending ss-small">待核验</span>
          </article>
        ))}
      </div>
    );
  }
  if (section.items?.length) {
    prose.push(
      <div className="ss-items" key="items">
        {section.items.map((item) => (
          <div key={item.title}>
            <h3 className="ss-h3">{item.title}</h3>
            <p className="ss-body"><Inline text={item.body} /></p>
          </div>
        ))}
      </div>
    );
  }
  if (section.steps?.length) {
    prose.push(
      <ol className="ss-steps" key="steps">
        {section.steps.map((step) => (
          <li key={step.title}>
            <strong>{step.title}</strong>
            <p className="ss-body"><Inline text={step.body} /></p>
          </li>
        ))}
      </ol>
    );
  }
  if (section.image) {
    flush();
    blocks.push(
      <figure className="ss-secgap" key="fig">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={section.image.src} alt={section.image.alt} style={{ maxWidth: "100%", borderRadius: 16 }} />
        {section.image.caption ? <figcaption className="ss-small">{section.image.caption}</figcaption> : null}
      </figure>
    );
  }
  flush();
  return <section id={section.id} className="ss-section">{blocks}</section>;
}

export function FaqBlock({ faq, heading, id }: { faq: { question: string; answer: string }[]; heading: string; id?: string }) {
  return (
    <section id={id ?? "faq"} className="ss-section ss-faq">
      <h2 className="ss-h2">{heading}</h2>
      {faq.map((entry) => (
        <details key={entry.question}>
          <summary>{entry.question}</summary>
          <p><Inline text={entry.answer} /></p>
        </details>
      ))}
    </section>
  );
}

/** The page's last word: one action back at this page's tool, in the tool's
 *  own verb, linking to the tool section's anchor. */
export function Closing({ text, href, label }: { text?: string; href: string; label: string }) {
  return (
    <section className="ss-section">
      <div className="ss-closing">
        {text ? <p className="ss-body" style={{ margin: 0 }}><Inline text={text} /></p> : null}
        <a className="btn btn-primary" href={href}>{label}</a>
      </div>
    </section>
  );
}

/** A generic inner page: hero (h1, lede, ctas) + sections in order + FAQ. */
export function PageBody({ content, faqHeading, before, after }: {
  content: PageContent;
  faqHeading: string;
  before?: (section: PageSection) => ReactNode | null;
  after?: (section: PageSection) => ReactNode | null;
}) {
  const first = content.sections[0];
  const seenDates = new Set<string>();
  return (
    <>
      <section className="ss-hero">
        <h1 className="ss-h1">{content.h1}</h1>
        <p className="ss-lede"><Inline text={content.heroText} /></p>
        {content.dateModified ? (
          <p className="ss-small">最近更新：<time dateTime={content.dateModified}>{content.dateModified}</time></p>
        ) : null}
        {content.ctas.length ? (
          <div className="ss-hero-ctas">
            {content.ctas.map((cta) => (
              <a key={cta.href} className={cta.primary ? "btn btn-primary" : "btn btn-secondary"} href={cta.href}>{cta.label}</a>
            ))}
          </div>
        ) : null}
      </section>
      {content.sections.map((section) => (
        <div key={section.id}>
          {before ? before(section) : null}
          <SectionBlock section={section} seenDates={seenDates} />
          {after ? after(section) : null}
        </div>
      ))}
      {content.faq?.length ? <FaqBlock faq={content.faq} heading={faqHeading} /> : null}
    </>
  );
}
