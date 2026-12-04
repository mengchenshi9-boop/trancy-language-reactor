import type { ReactNode } from "react";
import type { NativeRouteProps } from "./registry";
import { SiteHeader, SiteFooter } from "../site/SiteChrome";
import QuotaCalculator from "./QuotaCalculator";
import { uiStringsFor } from "../../lib/ui-strings";
import { entityIconPath, type PageSection } from "../../lib/content";
import { renderInline } from "../../lib/inline";

// 首页。第一屏是设计稿的舞台：深墨绿整幅地带，左边标题两行（原文主行 + 字幕式副行）、
// 一句导语和换算器白卡，右边深色照片出血到地带右缘。下方按 content.sections 的顺序：
// 对比表（12 栏）、额度换算器说明、核验方法（7/5）、常见问题（7/5）。

// 「以官网为准」是这张表的诚实空档：用次要色标出，不加粗、不冒充数字。
function withTbd(text: string): ReactNode[] {
  const parts = text.split("以官网为准");
  const nodes: ReactNode[] = [];
  parts.forEach((part, index) => {
    if (index > 0) nodes.push(<em className="tbd" key={`tbd-${index}`}>以官网为准</em>);
    if (part) nodes.push(part);
  });
  return nodes;
}

function SourceLine({ observedAt, sourceUrl }: { observedAt?: string; sourceUrl?: string }) {
  if (!observedAt && !sourceUrl) return null;
  return (
    <span className="when">
      {sourceUrl ? (
        <a href={sourceUrl} target="_blank" rel="noopener noreferrer">
          官方当页
        </a>
      ) : null}
      {observedAt ? <span> · 核验 {observedAt}</span> : null}
    </span>
  );
}

function ComparisonTable({ section }: { section: PageSection }) {
  const table = section.table;
  if (!table) return null;
  return (
    <table className="cmp">
      {table.caption ? <caption>{table.caption}</caption> : null}
      <thead>
        <tr>
          {table.columns.map((column, index) => (
            <th scope="col" key={index}>
              {column}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {table.rows.map((row, rowIndex) => (
          <tr key={rowIndex}>
            {row.cells.map((cell, cellIndex) => {
              if (cellIndex === 0) {
                const icon = entityIconPath(row.recordKey);
                return (
                  <td key={cellIndex}>
                    <span className="prod">
                      {icon ? <img src={icon} alt={`${cell} 标志`} width={26} height={26} /> : null}
                      <span>{cell}</span>
                    </span>
                    <SourceLine observedAt={row.observedAt} sourceUrl={row.sourceUrl} />
                  </td>
                );
              }
              return (
                <td key={cellIndex} data-label={table.columns[cellIndex]}>
                  {withTbd(cell)}
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function SectionBody({ text }: { text: string }) {
  return <p className="sec-body">{renderInline(text)}</p>;
}

// The approved lede renders in two moves so the first screen keeps one short
// sentence above the tool (one-path budget) and the approved text continues
// below the card, intact and in order.
function splitLede(text: string): [string, string] {
  const cut = text.indexOf("。");
  if (cut === -1) return [text, ""];
  return [text.slice(0, cut + 1), text.slice(cut + 1).trim()];
}

// The approved headline renders as a serif main line with the lighter cue
// line under it. Split at the colon when the copy has one (the colon stays
// in the main line); otherwise at the opening parenthesis. No character is
// inserted either way, so the h1's text content is exactly the approved
// string.
function splitHeadline(text: string): [string, string] {
  const colon = text.indexOf("：");
  if (colon !== -1) return [text.slice(0, colon + 1), text.slice(colon + 1)];
  const paren = text.indexOf("（");
  if (paren !== -1) return [text.slice(0, paren), text.slice(paren)];
  return [text, ""];
}

export default function HomePage({ route, content, config }: NativeRouteProps) {
  const t = uiStringsFor(config.language);
  const sections = content.sections ?? [];
  const [h1Main, h1Sub] = splitHeadline(content.h1);
  // One break opportunity per segment boundary; each segment stays whole.
  const h1Segs = h1Main.split("/");
  const [ledeLead, ledeRest] = splitLede(content.heroText ?? "");

  return (
    <>
      <SiteHeader config={config} currentPath={route.path} />
      <main id="main">
        <section className="stage" aria-labelledby="home-title">
          <div className="wrap" style={{ alignItems: "stretch" }}>
            <div className="stage-copy">
              <h1 id="home-title">
                {h1Segs.map((seg, i) => (
                  <span className="h1-seg" key={i}>
                    {seg}
                    {i < h1Segs.length - 1 ? "/" : null}
                    {i < h1Segs.length - 1 ? <wbr /> : null}
                  </span>
                ))}
                {h1Sub ? <span className="cue-sub">{h1Sub}</span> : null}
              </h1>
              <p className="lede">{ledeLead}</p>
              <div className="tool-card">
                <QuotaCalculator strings={t.tool} />
              </div>
              {ledeRest ? <p className="lede lede-more">{ledeRest}</p> : null}
            </div>
            <figure className="media">
              <div className="frame">
                <img src="/images/stage-night-watch.png" alt="夜晚桌前看视频的人" loading="eager" />
              </div>
              <figcaption>深夜开着视频逐句对字幕，是这类扩展最典型的使用场景。照片：osama naser via Pexels</figcaption>
            </figure>
          </div>
        </section>

        <div className="home-sections">
          {sections.map((section) => {
            if (section.id === "comparison-table") {
              return (
                <section className="section" id={section.id} key={section.id} aria-labelledby={`${section.id}-title`}>
                  <div className="wrap">
                    <h2 id={`${section.id}-title`}>{section.title}</h2>
                    <SectionBody text={section.body} />
                    <figure className="media band-media">
                      <div className="frame">
                        <img src="/images/commute-phone.jpg" alt="在行驶的车厢里用手机看视频" loading="lazy" />
                      </div>
                      <figcaption>通勤或旅途里的视频时间，是每月用量的主要来源。照片：GURYAN via Pexels</figcaption>
                    </figure>
                    <ComparisonTable section={section} />
                  </div>
                </section>
              );
            }
            if (section.id === "pending-directory") {
              return (
                <section className="section" id={section.id} key={section.id} aria-labelledby={`${section.id}-title`}>
                  <div className="wrap">
                    <h2 id={`${section.id}-title`}>{section.title}</h2>
                    <p className="section-body">{renderInline(section.body)}</p>
                    <ul className="directory-grid">
                      {(section.directory ?? []).map((entry) => (
                        <li className="directory-card" key={entry.name}>
                          <div className="directory-head">
                            <img
                              className="directory-icon"
                              src={entry.icon}
                              alt={`${entry.name} 标志`}
                              width={32}
                              height={32}
                              loading="lazy"
                            />
                            <h3>{entry.name}</h3>
                            <span className="tbd">待核验</span>
                          </div>
                          <p className="directory-blurb">{renderInline(entry.blurb)}</p>
                          <dl className="directory-facts">
                            <dt>支持平台</dt>
                            <dd>{renderInline(entry.platforms)}</dd>
                            <dt>价格档位</dt>
                            <dd>
                              {renderInline(entry.pricing)} <span className="tbd">待核验</span>
                            </dd>
                          </dl>
                        </li>
                      ))}
                    </ul>
                    <p className="directory-note">
                      这三款只进目录、不出详情页：名单来自扩展商店的同类产品，具体数字等本站逐项实测后再补。
                    </p>
                  </div>
                </section>
              );
            }
            if (section.id === "calculator") {
              return (
                <section className="section" id={section.id} key={section.id} aria-labelledby={`${section.id}-title`}>
                  <div className="wrap">
                    <h2 id={`${section.id}-title`}>{section.title}</h2>
                    <SectionBody text={section.body} />
                    {(section.items ?? []).length ? (
                      <div className="items-grid">
                        {(section.items ?? []).map((item) => (
                          <div className="item" key={item.title}>
                            <h3>{item.title}</h3>
                            <p>{renderInline(item.body)}</p>
                          </div>
                        ))}
                      </div>
                    ) : null}
                  </div>
                </section>
              );
            }
            if (section.id === "asset-pool") {
              return (
                <section className="section" id={section.id} key={section.id} aria-labelledby={`${section.id}-title`}>
                  <div className="wrap">
                    <h2 id={`${section.id}-title`}>{section.title}</h2>
                    <SectionBody text={section.body} />
                    <div className="items-grid">
                      {(section.items ?? []).map((item) => (
                        <div className="item" key={item.title}>
                          <h3>{item.title}</h3>
                          <p>{renderInline(item.body)}</p>
                        </div>
                      ))}
                    </div>
                    <div className="pool-photos">
                      <figure className="media">
                        <div className="frame">
                          <img src="/images/pool-desk.jpg" alt="书桌上摊开的笔记本与电脑" loading="lazy" />
                        </div>
                        <figcaption>逐格核对官网当页数字时的工作台。照片：Mike Ngo via Pexels</figcaption>
                      </figure>
                      <figure className="media">
                        <div className="frame">
                          <img src="/images/pool-couch.jpg" alt="窝在沙发上看视频的人" loading="lazy" />
                        </div>
                        <figcaption>沙发上看剧，是双语字幕最日常的场景。照片：cottonbro studio via Pexels</figcaption>
                      </figure>
                    </div>
                  </div>
                </section>
              );
            }
            if (section.id === "how-we-verify") {
              return (
                <section className="section" id={section.id} key={section.id} aria-labelledby={`${section.id}-title`}>
                  <div className="wrap grid-7-5">
                    <div>
                      <h2 id={`${section.id}-title`}>{section.title}</h2>
                      <SectionBody text={section.body} />
                      <ol className="steps">
                        {(section.steps ?? []).map((step, index) => (
                          <li className="step" key={step.title}>
                            <p className="n" aria-hidden="true">
                              {index + 1}
                            </p>
                            <div>
                              <h3>{step.title}</h3>
                              <p>{renderInline(step.body)}</p>
                            </div>
                          </li>
                        ))}
                      </ol>
                    </div>
                    <figure className="media side-media">
                      <div className="frame ratio-34">
                        <img src="/images/verify-notebook.jpg" alt="笔记本、笔和摊开的资料" loading="lazy" />
                      </div>
                      <figcaption>每一格数字都是当页手工核对后记下的（照片：Negative Space via Pexels）。</figcaption>
                    </figure>
                  </div>
                </section>
              );
            }
            if (section.id === "faq") {
              return (
                <section className="section" id={section.id} key={section.id} aria-labelledby={`${section.id}-title`}>
                  <div className="wrap grid-7-5">
                    <div>
                      <h2 id={`${section.id}-title`}>{section.title}</h2>
                      <SectionBody text={section.body} />
                      <div className="faq-list">
                        {(content.faq ?? []).slice(0, 4).map((item) => (
                          <div className="faq-item" key={item.question}>
                            <h3>{item.question}</h3>
                            <p>{renderInline(item.answer)}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="faq-side">
                      <figure className="media side-media">
                        <div className="frame ratio-square">
                          <img src="/images/faq-phone-earbuds.jpg" alt="桌面上的手机和耳机" loading="lazy" />
                        </div>
                        <figcaption>耳机和手机，是这类扩展最常见的随身组合（照片：Negative Space via Pexels）。</figcaption>
                      </figure>
                      <div className="faq-list">
                        {(content.faq ?? []).slice(4).map((item) => (
                          <div className="faq-item" key={item.question}>
                            <h3>{item.question}</h3>
                            <p>{renderInline(item.answer)}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </section>
              );
            }
            return (
              <section className="section" id={section.id} key={section.id} aria-labelledby={`${section.id}-title`}>
                <div className="wrap">
                  <h2 id={`${section.id}-title`}>{section.title}</h2>
                  <SectionBody text={section.body} />
                </div>
              </section>
            );
          })}
        </div>
      </main>
      <SiteFooter config={config} />
    </>
  );
}
