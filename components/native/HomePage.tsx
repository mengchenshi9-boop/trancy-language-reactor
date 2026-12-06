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

// 备用素材池：九张裁自已署名的 Pexels 原片（2026-11-28 核验），九张选自 Openverse 聚合的免费商用图库（2026-12-06 核验），全部登记在 /images/vision-manifest.json。
const assetPool = [
  { src: "/images/pool-desk.jpg", alt: "书桌上摊开的笔记与电脑", cap: "pool-desk：核对价格时的工作桌。", credit: "照片：Negative Space via Pexels（pool-desk）" },
  { src: "/images/pool-couch.jpg", alt: "夜里在屏幕前看视频的人", cap: "pool-couch：夜里开着视频对字幕。", credit: "照片：osama naser via Pexels（pool-couch）" },
  { src: "/images/pool-cafe.jpg", alt: "桌面上的手机与耳机", cap: "pool-cafe：随身手机加耳机组合。", credit: "照片：Negative Space via Pexels（pool-cafe）" },
  { src: "/images/pool-commute.jpg", alt: "行驶车厢里看手机的双手", cap: "pool-commute：通勤路上的视频时间。", credit: "照片：GURYAN via Pexels（pool-commute）" },
  { src: "/images/pool-video.jpg", alt: "手机屏幕上正在播放的视频", cap: "pool-video：手机端双语字幕画面。", credit: "照片：GURYAN via Pexels（pool-video）" },
  { src: "/images/pool-notebook.jpg", alt: "摊开的笔记本与笔尖", cap: "pool-notebook：逐句对照的翻译笔记。", credit: "照片：Negative Space via Pexels（pool-notebook）" },
  { src: "/images/pool-night.jpg", alt: "夜晚书桌前的屏幕与键盘", cap: "pool-night：长时间观看学习的环境光。", credit: "照片：osama naser via Pexels（pool-night）" },
  { src: "/images/pool-earbuds.jpg", alt: "耳机与手机并排放在桌面", cap: "pool-earbuds：随时开始字幕学习的小场景。", credit: "照片：Negative Space via Pexels（pool-earbuds）" },
  { src: "/images/pool-screen.jpg", alt: "屏幕光下的侧影", cap: "pool-screen：切换字幕语言的观者侧影。", credit: "照片：osama naser via Pexels（pool-screen）" },
  { src: "/images/pool-tv.jpg", alt: "客厅里电视机正在播放电影画面", cap: "pool-tv：客厅电视正播放影片，家庭观影场景。", credit: "照片：cogdogblog via Flickr（pool-tv）" },
  { src: "/images/pool-theater.jpg", alt: "装饰华丽的剧场大厅与舞台", cap: "pool-theater：剧场大厅的灯光与舞台。", credit: "照片：Paul Lowry via Flickr（pool-theater）" },
  { src: "/images/pool-laptopcoffee.jpg", alt: "木桌上的笔记本电脑与一杯咖啡", cap: "pool-laptopcoffee：随身笔记本加咖啡的学习角。", credit: "照片：topten5 via Flickr（pool-laptopcoffee）" },
  { src: "/images/pool-typing.jpg", alt: "双手在笔记本电脑键盘上敲字特写", cap: "pool-typing：敲键盘查资料的手部特写。", credit: "照片：Matt Moloney via StockSnap（pool-typing）" },
  { src: "/images/pool-books.jpg", alt: "深色背景上的书堆特写", cap: "pool-books：一摞待翻阅的书。", credit: "照片：Horia Varlan via Flickr（pool-books）" },
  { src: "/images/pool-readingroom.jpg", alt: "图书馆大阅览室的长桌与高窗", cap: "pool-readingroom：图书馆大阅览室。", credit: "照片：vincent desjardins via Flickr（pool-readingroom）" },
  { src: "/images/pool-cinema.jpg", alt: "灯光暗下的影院放映间", cap: "pool-cinema：放映厅灯光暗下的一刻。", credit: "照片：big-ashb via Flickr（pool-cinema）" },
  { src: "/images/pool-medialab.jpg", alt: "带多块屏幕的现代开放式自习区", cap: "pool-medialab：带屏幕的开放式自习区。", credit: "照片：University of Michigan MSIS via Flickr（pool-medialab）" },
  { src: "/images/pool-desksetup.jpg", alt: "昏暗房间里的三屏工作台", cap: "pool-desksetup：多屏对照资料的工作台。", credit: "照片：creecher94 via Flickr（pool-desksetup）" },
];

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

        <section className="section" id="asset-pool" aria-labelledby="asset-pool-title">
          <div className="wrap">
            <h2 id="asset-pool-title">备用素材池</h2>
            <p className="sec-body">
              供站内后续页面与配图挑选的备用照片素材：每张都登记在素材清单里，写明来源与核验日期，随用随取。
            </p>
            <ul className="asset-pool-grid">
              {assetPool.map((asset) => (
                <li className="asset-pool-card" key={asset.src}>
                  <img src={asset.src} alt={asset.alt} loading="lazy" />
                  <p className="asset-pool-cap">{asset.cap}</p>
                </li>
              ))}
            </ul>
            <p className="asset-pool-credit">
              备用画面共十八张：前九张裁自站内已在用的 Pexels 免费商用原片（核验日期 2026-11-28），后九张选自 Openverse 聚合的免费商用图库，以 CC BY 2.0／CC0 授权收录（核验日期 2026-12-06）；每张的摄影师署名、授权链接与来源页都逐张登记在 /images/vision-manifest.json。
            </p>
          </div>
        </section>
      </main>
      <SiteFooter config={config} />
    </>
  );
}
