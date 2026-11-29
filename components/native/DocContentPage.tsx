import type { NativeRouteProps } from "./registry";
import { SiteHeader, SiteFooter } from "../site/SiteChrome";
import { renderInline } from "../../lib/inline";

// 数据核验方法（/methodology/）与核验更新日志（/updates/）：同一份文档版式，
// 与隐私政策、服务条款同属 .doc 家族，沿用同一套字号、列宽与页眉页脚，
// 不新增外观、不新增组件族。文字全部来自 content/*.json。
export default function DocContentPage({ route, content, config }: NativeRouteProps) {
  const sections = content.sections ?? [];
  const updated = route.lastModified;
  return (
    <>
      <SiteHeader config={config} currentPath={route.path} />
      <main id="main" className="doc">
        <div className="wrap">
          <article className="col">
            <h1>{content.h1}</h1>
            {updated ? (
              <p className="updated">
                最后更新：<time dateTime={updated}>{updated}</time>
              </p>
            ) : null}
            {content.heroText ? <p>{renderInline(content.heroText)}</p> : null}
            {sections.map((section) => (
              <section key={section.id} id={section.id}>
                <h2>{section.title}</h2>
                {section.body ? <p>{renderInline(section.body)}</p> : null}
                {(section.items ?? []).map((item) => (
                  <div key={item.title}>
                    <h3>{item.title}</h3>
                    <p>{renderInline(item.body)}</p>
                  </div>
                ))}
              </section>
            ))}
          </article>
        </div>
      </main>
      <SiteFooter config={config} />
    </>
  );
}
