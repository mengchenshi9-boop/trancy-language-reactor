// 核验素材池（合规口径见 .shipsite/plan/compliance.md §6）：竞品官网与应用
// 商店页的截图，本站本地存储、不热链；每张文件名带观察日期（2026-12-03 真实
// 浏览器截取），来源链接挂在图注上。商标与页面内容归各自权利人所有，仅用于
// 指认核对对象。页面按分节挑选来源：/tuijian/ 候选名单用全部五家，
// /trancy-vs-language-reactor/ 对比表用两侧两家。

type EvidenceFigure = {
  file: string;
  caption: string;
  link: string;
  href: string;
  alt: string;
};

const evidenceFigures: Record<string, EvidenceFigure> = {
  trancy: {
    file: "/images/evidence/trancy-pricing-2026-12-03.jpg",
    caption: "Trancy 官方价格页",
    link: "trancy.org/pricing",
    href: "https://www.trancy.org/pricing",
    alt: "Trancy 官方价格页截图：Free、Premium、Premium + Advanced AI 三档价卡",
  },
  languageReactor: {
    file: "/images/evidence/language-reactor-store-2026-12-03.jpg",
    caption: "Language Reactor 应用商店页",
    link: "Chrome 应用商店",
    href: "https://chromewebstore.google.com/detail/language-reactor/hoombieeljmmljlkjmnheibnpciblicm",
    alt: "Language Reactor 的 Chrome 应用商店页截图：用户数与评分",
  },
  readFrog: {
    file: "/images/evidence/readfrog-pricing-2026-12-03.jpg",
    caption: "Read Frog 官方价格页",
    link: "readfrog.app/en/pricing",
    href: "https://readfrog.app/en/pricing",
    alt: "Read Frog 官方价格页截图：Free、Pro、Ultra 三档",
  },
  linglass: {
    file: "/images/evidence/linglass-home-2026-12-03.jpg",
    caption: "Linglass 官网首页",
    link: "linglass.app",
    href: "https://linglass.app/",
    alt: "Linglass 官网首页截图",
  },
  immersive: {
    file: "/images/evidence/immersivetranslate-pricing-2026-12-03.jpg",
    caption: "沉浸式翻译官方价格页",
    link: "immersivetranslate.com/pricing",
    href: "https://immersivetranslate.com/pricing",
    alt: "沉浸式翻译官方价格页截图：免费与 Pro、Max 两档",
  },
};

export function EvidenceFigures({ ids, note }: { ids: string[]; note: string }) {
  const rows = ids
    .map((id) => evidenceFigures[id])
    .filter((row): row is EvidenceFigure => row != null);
  if (!rows.length) return null;
  return (
    <>
      <p className="evidence-intro">{note}</p>
      <div className="evidence-grid">
        {rows.map((row) => (
          <figure key={row.file}>
            <img
              src={row.file}
              alt={row.alt}
              loading="lazy"
              decoding="async"
              width={1280}
              height={800}
            />
            <figcaption>
              {row.caption} · <a href={row.href}>{row.link}</a>
            </figcaption>
          </figure>
        ))}
      </div>
    </>
  );
}
